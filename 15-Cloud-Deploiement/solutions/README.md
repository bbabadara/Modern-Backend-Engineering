# Corrigés — Cloud Déploiement

## TP 1 : Déploiement AWS ECS avec Terraform

### Structure du projet

```
infra/
├── terraform/
│   ├── main.tf           # Providers + backend
│   ├── vpc.tf            # VPC, subnets, NAT
│   ├── ecs.tf            # Cluster, task definition, service
│   ├── rds.tf            # PostgreSQL
│   ├── redis.tf          # ElastiCache
│   ├── alb.tf            # Load balancer
│   ├── iam.tf            # Roles
│   └── variables.tf      # Variables
├── Dockerfile
├── .github/workflows/
│   └── deploy.yml
└── k6/
    └── load-test.js
```

### Terraform ECS + Auto-scaling

```hcl
# ecs.tf
resource "aws_ecs_cluster" "main" {
  name = "app-cluster-${var.environment}"
  setting {
    name  = "containerInsights"
    value = "enabled"
  }
}

resource "aws_ecs_task_definition" "api" {
  family                   = "api-${var.environment}"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = 512
  memory                   = 1024
  execution_role_arn       = aws_iam_role.ecs_execution.arn
  task_role_arn            = aws_iam_role.ecs_task.arn

  container_definitions = jsonencode([
    {
      name      = "api"
      image     = "${var.ecr_repository}:latest"
      essential = true
      portMappings = [{ containerPort = 3000, protocol = "tcp" }]
      environment = [
        { name = "NODE_ENV", value = var.environment },
        { name = "DB_HOST", value = aws_db_instance.postgres.address },
        { name = "DB_PORT", value = "5432" },
        { name = "DB_NAME", value = aws_db_instance.postgres.db_name },
        { name = "REDIS_HOST", value = aws_elasticache_replication_group.redis.primary_endpoint_address },
        { name = "REDIS_PORT", value = "6379" }
      ]
      secrets = [
        { name = "DB_PASSWORD", valueFrom = "${aws_secretsmanager_secret.db_password.arn}" }
      ]
      logConfiguration = {
        logDriver = "awslogs"
        options = {
          "awslogs-group"         = "/ecs/${var.environment}/api"
          "awslogs-region"        = var.region
          "awslogs-stream-prefix" = "api"
        }
      }
      healthCheck = {
        command     = ["CMD-SHELL", "curl -f http://localhost:3000/health || exit 1"]
        interval    = 30
        timeout     = 5
        retries     = 3
        startPeriod = 60
      }
    }
  ])
}

resource "aws_ecs_service" "api" {
  name            = "api-${var.environment}"
  cluster         = aws_ecs_cluster.main.id
  task_definition = aws_ecs_task_definition.api.arn
  desired_count   = 3
  launch_type     = "FARGATE"
  platform_version = "1.4.0"

  network_configuration {
    subnets         = module.vpc.private_subnets
    security_groups = [aws_security_group.ecs.id]
    assign_public_ip = false
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.api.arn
    container_name   = "api"
    container_port   = 3000
  }

  deployment_circuit_breaker {
    enable   = true
    rollback = true
  }

  deployment_controller {
    type = "ECS"
  }

  lifecycle {
    ignore_changes = [task_definition, desired_count]
  }
}

# Auto-scaling
resource "aws_appautoscaling_target" "api" {
  max_capacity       = 10
  min_capacity       = 2
  resource_id        = "service/${aws_ecs_cluster.main.name}/${aws_ecs_service.api.name}"
  scalable_dimension = "ecs:service:DesiredCount"
  service_namespace  = "ecs"
}

resource "aws_appautoscaling_policy" "api_cpu" {
  name               = "api-cpu-scaling"
  policy_type        = "TargetTrackingScaling"
  resource_id        = aws_appautoscaling_target.api.resource_id
  scalable_dimension = aws_appautoscaling_target.api.scalable_dimension
  service_namespace  = aws_appautoscaling_target.api.service_namespace

  target_tracking_scaling_policy_configuration {
    predefined_metric_specification {
      predefined_metric_type = "ECSServiceAverageCPUUtilization"
    }
    target_value = 70
    scale_in_cooldown  = 300
    scale_out_cooldown = 60
  }
}
```

### GitHub Actions (deploy.yml)

```yaml
name: Deploy to ECS
on:
  push:
    branches: [main]

env:
  AWS_REGION: eu-west-3
  ECR_REPOSITORY: myapp-api
  ECS_CLUSTER: app-cluster-production
  ECS_SERVICE: api-production

jobs:
  deploy:
    runs-on: ubuntu-latest
    permissions:
      id-token: write
      contents: read

    steps:
      - uses: actions/checkout@v4

      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: arn:aws:iam::${{ secrets.AWS_ACCOUNT_ID }}:role/github-actions
          aws-region: ${{ env.AWS_REGION }}

      - name: Login to ECR
        id: login-ecr
        uses: aws-actions/amazon-ecr-login@v2

      - name: Build, tag, and push image
        env:
          ECR_REGISTRY: ${{ steps.login-ecr.outputs.registry }}
          IMAGE_TAG: ${{ github.sha }}
        run: |
          docker build -t $ECR_REGISTRY/$ECR_REPOSITORY:$IMAGE_TAG .
          docker tag $ECR_REGISTRY/$ECR_REPOSITORY:$IMAGE_TAG $ECR_REGISTRY/$ECR_REPOSITORY:latest
          docker push --all-tags $ECR_REGISTRY/$ECR_REPOSITORY

      - name: Render task definition
        id: render-task-def
        uses: aws-actions/amazon-ecs-render-task-definition@v1
        with:
          task-definition: .aws/task-definition.json
          container-name: api
          image: ${{ steps.login-ecr.outputs.registry }}/${{ env.ECR_REPOSITORY }}:${{ github.sha }}

      - name: Deploy to ECS
        uses: aws-actions/amazon-ecs-deploy-task-definition@v1
        with:
          task-definition: ${{ steps.render-task-def.outputs.task-definition }}
          service: ${{ env.ECS_SERVICE }}
          cluster: ${{ env.ECS_CLUSTER }}
          wait-for-service-stability: true
```

---

## TP 2 : Serverless Todo API

### serverless.yml

```yaml
service: todo-api
frameworkVersion: '4'

provider:
  name: aws
  runtime: nodejs22.x
  region: eu-west-3
  environment:
    TODOS_TABLE: ${self:service}-${sls:stage}-todos
  iam:
    role:
      statements:
        - Effect: Allow
          Action:
            - dynamodb:Query
            - dynamodb:GetItem
            - dynamodb:PutItem
            - dynamodb:UpdateItem
            - dynamodb:DeleteItem
          Resource: !GetAtt TodosTable.Arn
        - Effect: Allow
          Action:
            - dynamodb:Query
          Resource: !GetAtt TodosTable.Arn/index/*

functions:
  createTodo:
    handler: src/todos.createTodo
    events:
      - httpApi:
          method: POST
          path: /todos
          authorizer:
            type: jwt
            identitySource: $request.header.Authorization
            issuerUrl: !GetAtt CognitoUserPool.ProviderURL
            audience:
              - !Ref CognitoUserPoolClient

  getTodo:
    handler: src/todos.getTodo
    events:
      - httpApi:
          method: GET
          path: /todos/{id}

  updateTodo:
    handler: src/todos.updateTodo
    events:
      - httpApi:
          method: PUT
          path: /todos/{id}

  deleteTodo:
    handler: src/todos.deleteTodo
    events:
      - httpApi:
          method: DELETE
          path: /todos/{id}

  listTodos:
    handler: src/todos.listTodos
    events:
      - httpApi:
          method: GET
          path: /todos

resources:
  Resources:
    TodosTable:
      Type: AWS::DynamoDB::Table
      Properties:
        TableName: ${self:service}-${sls:stage}-todos
        AttributeDefinitions:
          - AttributeName: id
            AttributeType: S
          - AttributeName: userId
            AttributeType: S
        KeySchema:
          - AttributeName: id
            KeyType: HASH
        GlobalSecondaryIndexes:
          - IndexName: ByUserId
            KeySchema:
              - AttributeName: userId
                KeyType: HASH
            Projection:
              ProjectionType: ALL
        BillingMode: PAY_PER_REQUEST
        TimeToLiveSpecification:
          AttributeName: expiresAt
          Enabled: true

    CognitoUserPool:
      Type: AWS::Cognito::UserPool
      Properties:
        UserPoolName: ${self:service}-${sls:stage}-users
        AutoVerifiedAttributes:
          - email

    CognitoUserPoolClient:
      Type: AWS::Cognito::UserPoolClient
      Properties:
        ClientName: ${self:service}-${sls:stage}-client
        UserPoolId: !Ref CognitoUserPool
        GenerateSecret: false

plugins:
  - serverless-iam-roles-per-function
  - serverless-offline
```

### Handler (extrait)

```javascript
// src/todos.js
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, GetCommand, UpdateCommand, DeleteCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { v4 as uuid } from 'uuid';
import { z } from 'zod';

const client = new DynamoDBClient({});
const dynamo = DynamoDBDocumentClient.from(client);
const TABLE = process.env.TODOS_TABLE;

const createSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(1000).optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
});

export const createTodo = async (event) => {
  const userId = event.requestContext.authorizer.jwt.claims.sub;
  const data = createSchema.parse(JSON.parse(event.body));

  const todo = {
    id: uuid(),
    userId,
    title: data.title,
    description: data.description || '',
    priority: data.priority || 'medium',
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    expiresAt: Math.floor(Date.now() / 1000) + 90 * 86400, // 90 days TTL
  };

  await dynamo.send(new PutCommand({
    TableName: TABLE,
    Item: todo,
  }));

  return {
    statusCode: 201,
    body: JSON.stringify(todo),
  };
};

export const listTodos = async (event) => {
  const userId = event.requestContext.authorizer.jwt.claims.sub;
  const { status } = event.queryStringParameters || {};

  let params = {
    TableName: TABLE,
    IndexName: 'ByUserId',
    KeyConditionExpression: 'userId = :userId',
    ExpressionAttributeValues: { ':userId': userId },
  };

  if (status === 'completed' || status === 'pending') {
    params.FilterExpression = 'completed = :completed';
    params.ExpressionAttributeValues[':completed'] = status === 'completed';
  }

  const result = await dynamo.send(new QueryCommand(params));
  return {
    statusCode: 200,
    body: JSON.stringify(result.Items),
  };
};
```
