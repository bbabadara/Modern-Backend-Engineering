# Corrigés — Projet Fil Rouge

## TP 1 : Infrastructure complète

### Initialisation Nx

```bash
# Création du workspace
npx create-nx-workspace@latest ebp --preset=ts

# Création des applications
npx nx g @nx/node:app apps/gateway
npx nx g @nx/node:app apps/auth-service
npx nx g @nx/node:app apps/user-service
npx nx g @nx/node:app apps/order-service
npx nx g @nx/node:app apps/payment-service --language=python
npx nx g @nx/node:app apps/notification-service --language=go

# Création des libs
npx nx g @nx/node:lib libs/shared
npx nx g @nx/node:lib libs/database
npx nx g @nx/node:lib libs/messaging
```

### Configuration Nx (project.json pour chaque app)

```json
// apps/gateway/project.json
{
  "name": "gateway",
  "targets": {
    "build": {
      "executor": "@nx/webpack:webpack",
      "outputs": ["{options.outputPath}"],
      "options": {
        "target": "node",
        "compiler": "tsc",
        "outputPath": "dist/apps/gateway",
        "main": "apps/gateway/src/main.ts",
        "tsConfig": "apps/gateway/tsconfig.app.json",
        "assets": ["apps/gateway/src/assets"]
      }
    },
    "serve": {
      "executor": "@nx/node:node",
      "options": {
        "buildTarget": "gateway:build"
      }
    },
    "test": {
      "executor": "@nx/jest:jest",
      "outputs": ["{workspaceRoot}/coverage/{projectRoot}"],
      "options": {
        "jestConfig": "apps/gateway/jest.config.ts"
      }
    },
    "docker": {
      "executor": "nx:run-commands",
      "options": {
        "command": "docker build -t ebp/gateway:latest -f apps/gateway/Dockerfile ."
      }
    }
  }
}
```

### Prisma Schema (Auth Service)

```prisma
// apps/auth-service/prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id        String   @id @default(cuid())
  email     String   @unique
  password  String
  name      String
  role      Role     @default(USER)
  mfaSecret String?
  isActive  Boolean  @default(true)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@map("users")
}

enum Role {
  ADMIN
  MANAGER
  USER
}

model RefreshToken {
  id        String   @id @default(cuid())
  token     String   @unique
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  expiresAt DateTime
  createdAt DateTime @default(now())

  @@index([userId])
  @@map("refresh_tokens")
}
```

### Seed Script

```typescript
// apps/auth-service/prisma/seed.ts
import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await argon2.hash('admin123');
  const userPassword = await argon2.hash('user123');

  await prisma.user.createMany({
    data: [
      { email: 'admin@ebp.com', password: adminPassword, name: 'Admin', role: 'ADMIN' },
      { email: 'user@ebp.com', password: userPassword, name: 'User', role: 'USER' },
    ],
    skipDuplicates: true,
  });

  console.log('Seed completed');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
```

---

## TP 2 : Déploiement Kubernetes

### Kind Cluster Configuration

```yaml
# infra/k8s/kind-config.yaml
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
nodes:
  - role: control-plane
    kubeadmConfigPatches:
      - |
        kind: InitConfiguration
        nodeRegistration:
          kubeletExtraArgs:
            node-labels: "ingress-ready=true"
    extraPortMappings:
      - containerPort: 80
        hostPort: 80
        protocol: TCP
      - containerPort: 443
        hostPort: 443
        protocol: TCP
  - role: worker
  - role: worker
  - role: worker
```

### K8s Manifestes Complets

```yaml
# infra/k8s/ebp.yaml
apiVersion: v1
kind: Namespace
metadata:
  name: ebp-production
---
# ConfigMap
apiVersion: v1
kind: ConfigMap
metadata:
  name: ebp-config
  namespace: ebp-production
data:
  NODE_ENV: "production"
  LOG_LEVEL: "info"
  DB_HOST: "postgres-service"
  DB_PORT: "5432"
  DB_NAME: "ebp"
  REDIS_HOST: "redis-service"
  REDIS_PORT: "6379"
  KAFKA_BROKERS: "kafka-service:9092"
---
# Secrets
apiVersion: v1
kind: Secret
metadata:
  name: ebp-secrets
  namespace: ebp-production
type: Opaque
stringData:
  JWT_SECRET: "change-in-production-use-external-secrets"
  DB_PASSWORD: "ebp"
  REDIS_PASSWORD: ""
---
# PostgreSQL
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: postgres
  namespace: ebp-production
spec:
  serviceName: postgres
  replicas: 1
  selector:
    matchLabels:
      app: postgres
  template:
    metadata:
      labels:
        app: postgres
    spec:
      containers:
        - name: postgres
          image: postgres:16-alpine
          ports:
            - containerPort: 5432
          env:
            - name: POSTGRES_DB
              value: "ebp"
            - name: POSTGRES_USER
              value: "ebp"
            - name: POSTGRES_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: ebp-secrets
                  key: DB_PASSWORD
          volumeMounts:
            - name: data
              mountPath: /var/lib/postgresql/data
  volumeClaimTemplates:
    - metadata:
        name: data
      spec:
        accessModes: ["ReadWriteOnce"]
        resources:
          requests:
            storage: 10Gi
---
apiVersion: v1
kind: Service
metadata:
  name: postgres-service
  namespace: ebp-production
spec:
  selector:
    app: postgres
  ports:
    - port: 5432
      targetPort: 5432
---
# API Deployment
apiVersion: apps/v1
kind: Deployment
metadata:
  name: gateway
  namespace: ebp-production
spec:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app: gateway
  template:
    metadata:
      labels:
        app: gateway
      annotations:
        prometheus.io/scrape: "true"
        prometheus.io/port: "8080"
    spec:
      containers:
        - name: gateway
          image: ebp/gateway:latest
          imagePullPolicy: Always
          ports:
            - containerPort: 8080
          envFrom:
            - configMapRef:
                name: ebp-config
            - secretRef:
                name: ebp-secrets
          resources:
            requests:
              memory: "256Mi"
              cpu: "250m"
            limits:
              memory: "512Mi"
              cpu: "500m"
          livenessProbe:
            httpGet:
              path: /health
              port: 8080
            initialDelaySeconds: 10
            periodSeconds: 15
          readinessProbe:
            httpGet:
              path: /health
              port: 8080
            initialDelaySeconds: 5
            periodSeconds: 10
---
apiVersion: v1
kind: Service
metadata:
  name: gateway-service
  namespace: ebp-production
spec:
  selector:
    app: gateway
  ports:
    - port: 80
      targetPort: 8080
  type: ClusterIP
---
# HPA
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: gateway-hpa
  namespace: ebp-production
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: gateway
  minReplicas: 2
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
---
# Ingress
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: ebp-ingress
  namespace: ebp-production
  annotations:
    nginx.ingress.kubernetes.io/ssl-redirect: "true"
    nginx.ingress.kubernetes.io/limit-rps: "100"
spec:
  ingressClassName: nginx
  tls:
    - hosts:
        - api.ebp.local
      secretName: ebp-tls
  rules:
    - host: api.ebp.local
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: gateway-service
                port:
                  number: 80
```

### Script de déploiement

```bash
#!/bin/bash
# tools/scripts/deploy-kind.sh

set -euo pipefail

echo "📦 Creating Kind cluster..."
kind create cluster --config infra/k8s/kind-config.yaml

echo "🔧 Installing NGINX Ingress..."
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/main/deploy/static/provider/kind/deploy.yaml

echo "📥 Loading Docker images..."
for service in gateway auth-service user-service order-service payment-service notification-service; do
  docker build -t ebp/$service:latest -f apps/$service/Dockerfile .
  kind load docker-image ebp/$service:latest
done

echo "🚀 Deploying EBP..."
kubectl apply -f infra/k8s/ebp.yaml

echo "📊 Deploying monitoring..."
kubectl create namespace monitoring
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo update
helm install prometheus prometheus-community/kube-prometheus-stack \
  --namespace monitoring \
  --set grafana.adminPassword=admin

echo "🔍 Deploying Jaeger..."
kubectl create namespace observability
kubectl apply -f https://raw.githubusercontent.com/jaegertracing/jaeger-operator/master/config/samples/simplest.yaml -n observability

echo "✅ Deployment complete!"
echo "   API: https://api.ebp.local"
echo "   Grafana: http://localhost:3000 (admin/admin)"
echo "   Jaeger: http://localhost:16686"

# Port forward for local access
kubectl port-forward -n ingress-nginx service/ingress-nginx-controller 8080:80 &
kubectl port-forward -n monitoring service/prometheus-grafana 3000:80 &
kubectl port-forward -n observability service/simplest-query 16686:16686 &
```
