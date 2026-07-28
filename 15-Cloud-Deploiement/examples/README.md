# Exemples — Cloud Déploiement

## Exemple 1 : Terraform — Stack AWS complète (VPC + ECS + RDS)

```hcl
# provider.tf
provider "aws" {
  region = "eu-west-3"
}

terraform {
  backend "s3" {
    bucket = "myapp-terraform-state"
    key    = "prod/terraform.tfstate"
    region = "eu-west-3"
    dynamodb_table = "terraform-locks"
  }
}

# vpc.tf
module "vpc" {
  source = "terraform-aws-modules/vpc/aws"
  name = "app-vpc"
  cidr = "10.0.0.0/16"

  azs             = ["eu-west-3a", "eu-west-3b"]
  private_subnets = ["10.0.1.0/24", "10.0.2.0/24"]
  public_subnets  = ["10.0.101.0/24", "10.0.102.0/24"]

  enable_nat_gateway = true
  enable_vpn_gateway = false
  enable_dns_hostnames = true

  tags = { Environment = "prod" }
}

# ecs.tf
resource "aws_ecs_cluster" "main" {
  name = "app-cluster"
  setting {
    name  = "containerInsights"
    value = "enabled"
  }
}

resource "aws_ecs_task_definition" "api" {
  family                   = "api-task"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = "512"
  memory                   = "1024"
  execution_role_arn       = aws_iam_role.ecs_execution.arn
  task_role_arn            = aws_iam_role.ecs_task.arn

  container_definitions = jsonencode([
    {
      name      = "api"
      image     = "${aws_ecr_repository.api.repository_url}:latest"
      essential = true
      portMappings = [{ containerPort = 3000, protocol = "tcp" }]
      environment = [
        { name = "NODE_ENV", value = "production" },
        { name = "DB_HOST", value = aws_db_instance.postgres.address },
        { name = "DB_NAME", value = aws_db_instance.postgres.db_name }
      ]
      logConfiguration = {
        logDriver = "awslogs"
        options = {
          "awslogs-group"         = "/ecs/api"
          "awslogs-region"        = "eu-west-3"
          "awslogs-stream-prefix" = "api"
        }
      }
    }
  ])
}

# rds.tf
resource "aws_db_instance" "postgres" {
  identifier = "app-db"
  engine     = "postgres"
  engine_version = "16.3"
  instance_class = "db.t3.medium"

  db_name  = "app"
  username = "admin"
  password = random_password.db.result

  allocated_storage     = 100
  storage_encrypted     = true
  backup_retention_period = 30
  deletion_protection   = true

  vpc_security_group_ids = [aws_security_group.rds.id]
  db_subnet_group_name   = aws_db_subnet_group.main.name
}

# iam.tf
resource "aws_iam_role" "ecs_execution" {
  name = "ecs-execution-role"
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Action = "sts:AssumeRole"
      Effect = "Allow"
      Principal = { Service = "ecs-tasks.amazonaws.com" }
    }]
  })
}

resource "aws_iam_role_policy_attachment" "ecs_execution" {
  role       = aws_iam_role.ecs_execution.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"
}
```

## Exemple 2 : GitHub Actions — Déploiement AWS

```yaml
name: Deploy to AWS ECS

on:
  push:
    branches: [main]

env:
  AWS_REGION: eu-west-3
  ECR_REPOSITORY: myapp-api
  ECS_CLUSTER: app-cluster
  ECS_SERVICE: api-service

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
          role-to-assume: arn:aws:iam::123456789:role/github-actions-role
          aws-region: ${{ env.AWS_REGION }}

      - name: Login to Amazon ECR
        id: login-ecr
        uses: aws-actions/amazon-ecr-login@v2

      - name: Build and push Docker image
        env:
          ECR_REGISTRY: ${{ steps.login-ecr.outputs.registry }}
          IMAGE_TAG: ${{ github.sha }}
        run: |
          docker build -t $ECR_REGISTRY/$ECR_REPOSITORY:$IMAGE_TAG .
          docker push $ECR_REGISTRY/$ECR_REPOSITORY:$IMAGE_TAG
          echo "image=$ECR_REGISTRY/$ECR_REPOSITORY:$IMAGE_TAG" >> $GITHUB_OUTPUT

      - name: Deploy to ECS
        run: |
          aws ecs update-service \
            --cluster ${{ env.ECS_CLUSTER }} \
            --service ${{ env.ECS_SERVICE }} \
            --force-new-deployment \
            --task-definition api-task:$(aws ecs describe-task-definition \
              --task-definition api-task \
              --query 'taskDefinition.revision' \
              --output text)

      - name: Wait for deployment
        run: |
          aws ecs wait services-stable \
            --cluster ${{ env.ECS_CLUSTER }} \
            --services ${{ env.ECS_SERVICE }}
```

## Exemple 3 : Lambda avec API Gateway (Serverless Framework)

```yaml
# serverless.yml
service: user-api

provider:
  name: aws
  runtime: nodejs22.x
  region: eu-west-3
  environment:
    DB_HOST: ${ssm:/prod/db/host}
    DB_NAME: ${ssm:/prod/db/name}
  iam:
    role:
      statements:
        - Effect: Allow
          Action:
            - ssm:GetParameter
            - kms:Decrypt
          Resource: "*"
        - Effect: Allow
          Action:
            - dynamodb:Query
            - dynamodb:PutItem
          Resource: "arn:aws:dynamodb:*:*:table/users"

functions:
  createUser:
    handler: src/users.createUser
    events:
      - httpApi:
          method: POST
          path: /users
    memorySize: 256
    timeout: 10

  getUser:
    handler: src/users.getUser
    events:
      - httpApi:
          method: GET
          path: /users/{id}
    memorySize: 128
    timeout: 5

  listUsers:
    handler: src/users.listUsers
    events:
      - httpApi:
          method: GET
          path: /users

plugins:
  - serverless-iam-roles-per-function
  - serverless-offline

custom:
  serverless-offline:
    httpPort: 4000
```

## Exemple 4 : Lambda Handler (Node.js)

```javascript
// src/users.js
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { v4 as uuid } from 'uuid';

const client = new DynamoDBClient({});
const dynamo = DynamoDBDocumentClient.from(client);

export const createUser = async (event) => {
  const { name, email } = JSON.parse(event.body);

  const user = {
    id: uuid(),
    name,
    email,
    createdAt: new Date().toISOString(),
  };

  await dynamo.send(new PutCommand({
    TableName: process.env.USERS_TABLE,
    Item: user,
    ConditionExpression: 'attribute_not_exists(email)',
  }));

  return {
    statusCode: 201,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(user),
  };
};

export const getUser = async (event) => {
  const { id } = event.pathParameters;

  const result = await dynamo.send(new GetCommand({
    TableName: process.env.USERS_TABLE,
    Key: { id },
  }));

  if (!result.Item) {
    return { statusCode: 404, body: JSON.stringify({ error: 'User not found' }) };
  }

  return {
    statusCode: 200,
    body: JSON.stringify(result.Item),
  };
};
```

## Exemple 5 : SQS Consumer avec Lambda

```javascript
// src/order-processor.js
export const handler = async (event) => {
  for (const record of event.Records) {
    const order = JSON.parse(record.body);
    console.log(`Processing order ${order.orderId}`);

    try {
      await processOrder(order);
    } catch (error) {
      console.error(`Failed to process order ${order.orderId}:`, error);
      // Return batch failures for SQS retry/DLQ
      return {
        batchItemFailures: [{ itemIdentifier: record.messageId }],
      };
    }
  }

  return { batchItemFailures: [] };
};
```

```yaml
# serverless.yml
functions:
  orderProcessor:
    handler: src/order-processor.handler
    events:
      - sqs:
          arn: arn:aws:sqs:eu-west-3:123456789:order-queue
          batchSize: 10
          maximumBatchingWindowInSeconds: 5
          functionResponseType: ReportBatchItemFailures
```

## Exemple 6 : Pulumi — Infrastructure TypeScript

```typescript
import * as pulumi from "@pulumi/pulumi";
import * as aws from "@pulumi/aws";
import * as awsx from "@pulumi/awsx";

const config = new pulumi.Config();
const environment = config.require("environment");

// VPC
const vpc = new awsx.ecs.Vpc("app-vpc", {
  numberOfAvailabilityZones: 2,
});

// ECS Cluster
const cluster = new aws.ecs.Cluster("app-cluster", {
  tags: { Environment: environment },
});

// ECR Repository
const repo = new aws.ecr.Repository("app-repo", {
  imageScanningConfiguration: { scanOnPush: true },
  tags: { Environment: environment },
});

// Fargate Service
const service = new awsx.ecs.FargateService("app-service", {
  cluster: cluster.arn,
  desiredCount: 3,
  networkConfiguration: {
    subnets: vpc.privateSubnetIds,
    securityGroups: vpc.securityGroupIds,
  },
  taskDefinitionArgs: {
    containers: {
      api: {
        image: pulumi.interpolate`${repo.repositoryUrl}:latest`,
        memory: 512,
        cpu: 256,
        portMappings: [{ containerPort: 3000, targetPort: 80 }],
        environment: [
          { name: "NODE_ENV", value: environment },
        ],
      },
    },
  },
});

// RDS
const db = new aws.rds.Instance("app-db", {
  engine: "postgres",
  engineVersion: "16.3",
  instanceClass: "db.t3.medium",
  allocatedStorage: 100,
  dbName: "app",
  username: "admin",
  password: config.requireSecret("dbPassword"),
  skipFinalSnapshot: false,
  backupRetentionPeriod: 30,
  dbSubnetGroupName: new aws.rds.SubnetGroup("db-subnet", {
    subnetIds: vpc.privateSubnetIds,
  }).name,
  vpcSecurityGroupIds: vpc.securityGroupIds,
});

export const clusterName = cluster.name;
export const dbEndpoint = db.endpoint;
export const repositoryUrl = repo.repositoryUrl;
```

## Exemple 7 : Auto-scaling basé sur SQS

```hcl
# auto-scaling avec SQS queue depth
resource "aws_appautoscaling_target" "worker" {
  service_namespace  = "ecs"
  resource_id        = "service/app-cluster/worker-service"
  scalable_dimension = "ecs:service:DesiredCount"
  min_capacity       = 1
  max_capacity       = 20
}

resource "aws_appautoscaling_policy" "sqs" {
  name               = "sqs-scaling"
  policy_type        = "TargetTrackingScaling"
  resource_id        = aws_appautoscaling_target.worker.resource_id
  scalable_dimension = aws_appautoscaling_target.worker.scalable_dimension
  service_namespace  = aws_appautoscaling_target.worker.service_namespace

  target_tracking_scaling_policy_configuration {
    target_value = 1000

    customized_metric_specification {
      metrics {
        id = "m1"
        label = "GetQueueAttributes"
        return_data = false
        metric_stat {
          metric {
            namespace = "AWS/SQS"
            metric_name = "ApproximateNumberOfMessagesVisible"
            dimensions = [{
              name = "QueueName"
              value = "worker-queue"
            }]
          }
          stat = "Average"
        }
      }
      // Scale based on messages per task
      metrics {
        id = "m2"
        label = "Calculate messages per task"
        return_data = true
        expression = "m1 / 1000"
      }
    }
  }
}
```

## Exemple 8 : CloudFormation (alternative à Terraform)

```yaml
# template.yaml
AWSTemplateFormatVersion: '2010-09-09'
Description: API Stack

Parameters:
  Environment:
    Type: String
    Default: production

Resources:
  VPC:
    Type: AWS::EC2::VPC
    Properties:
      CidrBlock: 10.0.0.0/16
      EnableDnsHostnames: true
      Tags:
        - Key: Name
          Value: !Sub ${Environment}-vpc

  PublicSubnet:
    Type: AWS::EC2::Subnet
    Properties:
      VpcId: !Ref VPC
      CidrBlock: 10.0.1.0/24
      MapPublicIpOnLaunch: true
      AvailabilityZone: !Select [0, !GetAZs '']

  ECSCluster:
    Type: AWS::ECS::Cluster
    Properties:
      ClusterName: !Sub ${Environment}-cluster

  TaskDefinition:
    Type: AWS::ECS::TaskDefinition
    Properties:
      Family: api-task
      NetworkMode: awsvpc
      RequiresCompatibilities:
        - FARGATE
      Cpu: '512'
      Memory: '1024'
      ExecutionRoleArn: !GetAtt ExecutionRole.Arn
      ContainerDefinitions:
        - Name: api
          Image: !Sub ${AWS::AccountId}.dkr.ecr.${AWS::Region}.amazonaws.com/api:latest
          PortMappings:
            - ContainerPort: 3000
          LogConfiguration:
            LogDriver: awslogs
            Options:
              awslogs-group: /ecs/api
              awslogs-region: !Ref AWS::Region
              awslogs-stream-prefix: api
```

## Exemple 9 : Monitoring CloudWatch

```hcl
# cloudwatch.tf
resource "aws_cloudwatch_log_group" "api" {
  name              = "/ecs/api"
  retention_in_days = 30
}

resource "aws_cloudwatch_metric_alarm" "high_cpu" {
  alarm_name          = "api-high-cpu"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = "2"
  metric_name         = "CPUUtilization"
  namespace           = "AWS/ECS"
  period              = "300"
  statistic           = "Average"
  threshold           = "80"
  alarm_description   = "CPU > 80% for 10 minutes"
  alarm_actions       = [aws_sns_topic.alerts.arn]

  dimensions = {
    ClusterName = aws_ecs_cluster.main.name
    ServiceName = aws_ecs_service.api.name
  }
}

resource "aws_cloudwatch_dashboard" "main" {
  dashboard_name = "api-dashboard"
  dashboard_body = jsonencode({
    widgets = [
      {
        type = "metric"
        properties = {
          metrics = [
            ["AWS/ECS", "CPUUtilization", { stat = "Average" }],
            ["AWS/ECS", "MemoryUtilization", { stat = "Average" }],
          ]
          period = 300
          stat   = "Average"
          region = "eu-west-3"
          title  = "ECS Cluster Metrics"
        }
      }
    ]
  })
}
```

## Exemple 10 : Cost Optimization — AWS Budget + Lambda

```javascript
// src/cost-optimizer.js
import { EC2Client, DescribeInstancesCommand, StopInstancesCommand } from '@aws-sdk/client-ec2';
import { RDSClient, StopDBInstanceCommand } from '@aws-sdk/client-rds';

const ec2 = new EC2Client({});
const rds = new RDSClient({});

// Lambda scheduled to stop dev resources at night
export const handler = async (event) => {
  const hour = new Date().getHours();
  const isNight = hour < 8 || hour > 19;

  if (!isNight) return { stopped: 0 };

  // Stop non-production EC2 instances
  const instances = await ec2.send(new DescribeInstancesCommand({
    Filters: [
      { Name: 'tag:Environment', Values: ['dev', 'staging'] },
      { Name: 'instance-state-name', Values: ['running'] },
    ],
  }));

  let stopped = 0;
  for (const reservation of instances.Reservations) {
    for (const instance of reservation.Instances) {
      await ec2.send(new StopInstancesCommand({ InstanceIds: [instance.InstanceId] }));
      stopped++;
    }
  }

  // Stop dev RDS
  const dbInstances = ['dev-db', 'staging-db'];
  for (const db of dbInstances) {
    try {
      await rds.send(new StopDBInstanceCommand({ DBInstanceIdentifier: db }));
      stopped++;
    } catch (e) {
      // Instance may already be stopped
    }
  }

  return { stopped };
};
```
