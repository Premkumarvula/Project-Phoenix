# Project Phoenix - Detailed Architecture

## Table of Contents
1. [Network Architecture](#network-architecture)
2. [Compute Architecture](#compute-architecture)
3. [Security Architecture](#security-architecture)
4. [Monitoring Architecture](#monitoring-architecture)
5. [CI/CD Architecture](#cicd-architecture)
6. [Data Flow](#data-flow)
7. [Component Specifications](#component-specifications)

---

## Network Architecture

### VPC Design

```
VPC: 10.0.0.0/16 (65,536 IPs)

┌─────────────────────────────────────────────────────────────────┐
│ Region: us-east-1 (or your preferred region)                    │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │ Availability Zone 1 (us-east-1a)                       │    │
│  │                                                         │    │
│  │  Public Subnet:  10.0.1.0/24  (256 IPs)               │    │
│  │    - NAT Gateway                                       │    │
│  │    - ALB (if public-facing)                           │    │
│  │                                                         │    │
│  │  Private Subnet: 10.0.11.0/24 (256 IPs)              │    │
│  │    - ECS Fargate Tasks                                │    │
│  │    - Application Containers                           │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │ Availability Zone 2 (us-east-1b)                       │    │
│  │                                                         │    │
│  │  Public Subnet:  10.0.2.0/24  (256 IPs)               │    │
│  │    - NAT Gateway                                       │    │
│  │    - ALB (if public-facing)                           │    │
│  │                                                         │    │
│  │  Private Subnet: 10.0.12.0/24 (256 IPs)              │    │
│  │    - ECS Fargate Tasks                                │    │
│  │    - Application Containers                           │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │ Availability Zone 3 (us-east-1c) - Optional            │    │
│  │                                                         │    │
│  │  Public Subnet:  10.0.3.0/24  (256 IPs)               │    │
│  │  Private Subnet: 10.0.13.0/24 (256 IPs)              │    │
│  └────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

### Routing Tables

**Public Subnet Route Table:**
```
Destination       Target
10.0.0.0/16      local
0.0.0.0/0        Internet Gateway
```

**Private Subnet Route Table (per AZ):**
```
Destination       Target
10.0.0.0/16      local
0.0.0.0/0        NAT Gateway (in same AZ)
```

### Network Components

| Component | Purpose | Configuration |
|-----------|---------|---------------|
| **Internet Gateway** | Enables internet access for public subnets | One per VPC |
| **NAT Gateway** | Enables outbound internet for private subnets | One per AZ (HA) |
| **Route Tables** | Controls traffic routing | Separate for public/private |
| **Network ACLs** | Subnet-level firewall | Default allow, custom rules optional |
| **Security Groups** | Instance-level firewall | Deny all by default, explicit allow |

---

## Compute Architecture

### ECS Fargate Cluster

```
┌─────────────────────────────────────────────────────────────┐
│                    ECS Cluster: phoenix-{env}                │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │ ECS Service: portfolio-service                      │    │
│  │                                                      │    │
│  │  Task Definition: portfolio-task                    │    │
│  │    - CPU: 256 (.25 vCPU)                           │    │
│  │    - Memory: 512 MB                                │    │
│  │    - Container: portfolio-app                      │    │
│  │      * Image: {account}.dkr.ecr.{region}.amazonaws.com/phoenix-portfolio:{tag} │
│  │      * Port: 80 or 3000                            │    │
│  │      * Health Check: /health or /                  │    │
│  │      * Logs: CloudWatch Logs                       │    │
│  │                                                      │    │
│  │  Desired Count: 2 (min: 1, max: 10)                │    │
│  │  Deployment: Rolling update                         │    │
│  │  Load Balancer: ALB Target Group                   │    │
│  └────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

### Application Load Balancer

```
┌─────────────────────────────────────────────────────────────┐
│              Application Load Balancer (ALB)                 │
│                                                              │
│  Scheme: Internet-facing                                    │
│  Subnets: Public subnets (multi-AZ)                        │
│  Security Group: Allow 80, 443 from 0.0.0.0/0              │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │ Listener: HTTPS (443)                               │    │
│  │   - Certificate: ACM Certificate                    │    │
│  │   - Default Action: Forward to Target Group        │    │
│  │   - SSL Policy: ELBSecurityPolicy-TLS-1-2-2017-01 │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │ Listener: HTTP (80)                                 │    │
│  │   - Default Action: Redirect to HTTPS              │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │ Target Group: portfolio-tg                          │    │
│  │   - Protocol: HTTP                                  │    │
│  │   - Port: 80 or 3000                               │    │
│  │   - Target Type: IP (for Fargate)                  │    │
│  │   - Health Check:                                   │    │
│  │     * Path: /health or /                           │    │
│  │     * Interval: 30s                                │    │
│  │     * Timeout: 5s                                  │    │
│  │     * Healthy Threshold: 2                         │    │
│  │     * Unhealthy Threshold: 3                       │    │
│  └────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

### Auto Scaling Configuration

```yaml
Target Tracking Scaling Policies:
  - CPU Utilization:
      Target: 70%
      Scale Out: Add 1 task when > 70% for 2 minutes
      Scale In: Remove 1 task when < 70% for 5 minutes
  
  - Memory Utilization:
      Target: 80%
      Scale Out: Add 1 task when > 80% for 2 minutes
      Scale In: Remove 1 task when < 80% for 5 minutes

  - ALB Request Count:
      Target: 1000 requests per target
      Scale Out: Add 1 task when exceeded
      Scale In: Remove 1 task when below threshold

Capacity:
  Development:
    Min: 1, Desired: 1, Max: 3
  Staging:
    Min: 1, Desired: 2, Max: 5
  Production:
    Min: 2, Desired: 2, Max: 10
```

---

## Security Architecture

### Security Layers

```
┌─────────────────────────────────────────────────────────────┐
│ Layer 1: Edge Security                                       │
│   - CloudFront with WAF                                     │
│   - DDoS Protection (AWS Shield Standard)                   │
│   - Geo-blocking (optional)                                 │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ Layer 2: Network Security                                    │
│   - Security Groups (stateful firewall)                     │
│   - Network ACLs (stateless firewall)                       │
│   - Private Subnets for compute                             │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ Layer 3: Application Security                                │
│   - HTTPS only (TLS 1.2+)                                   │
│   - ACM managed certificates                                │
│   - Container image scanning (ECR)                          │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ Layer 4: Access Control                                      │
│   - IAM Roles with least privilege                          │
│   - No hardcoded credentials                                │
│   - Secrets Manager for sensitive data                      │
└─────────────────────────────────────────────────────────────┘
```

### Security Groups

**ALB Security Group:**
```
Inbound:
  - Port 443 (HTTPS) from 0.0.0.0/0
  - Port 80 (HTTP) from 0.0.0.0/0

Outbound:
  - All traffic to ECS Security Group
```

**ECS Security Group:**
```
Inbound:
  - Port 80/3000 from ALB Security Group
  - Port 443 from ALB Security Group (if needed)

Outbound:
  - Port 443 to 0.0.0.0/0 (for AWS API calls, ECR pulls)
  - Port 80 to 0.0.0.0/0 (for package downloads)
```

### IAM Roles

**ECS Task Execution Role:**
```json
{
  "Purpose": "Allows ECS to pull images and write logs",
  "Permissions": [
    "ecr:GetAuthorizationToken",
    "ecr:BatchCheckLayerAvailability",
    "ecr:GetDownloadUrlForLayer",
    "ecr:BatchGetImage",
    "logs:CreateLogStream",
    "logs:PutLogEvents",
    "secretsmanager:GetSecretValue"
  ]
}
```

**ECS Task Role:**
```json
{
  "Purpose": "Allows application to access AWS services",
  "Permissions": [
    "s3:GetObject (if needed)",
    "dynamodb:Query (if needed)",
    "ses:SendEmail (if needed)"
  ]
}
```

**Jenkins Role (for CI/CD):**
```json
{
  "Purpose": "Allows Jenkins to deploy to AWS",
  "Permissions": [
    "ecr:PutImage",
    "ecr:InitiateLayerUpload",
    "ecr:UploadLayerPart",
    "ecr:CompleteLayerUpload",
    "ecs:UpdateService",
    "ecs:DescribeServices",
    "ecs:RegisterTaskDefinition",
    "iam:PassRole"
  ]
}
```

### WAF Rules

```yaml
WAF Web ACL Rules:
  1. Rate Limiting:
     - Max 2000 requests per 5 minutes per IP
     - Action: Block
  
  2. Geographic Restrictions (Optional):
     - Allow: Specific countries
     - Action: Block others
  
  3. AWS Managed Rules:
     - Core Rule Set (CRS)
     - Known Bad Inputs
     - SQL Injection
     - XSS Prevention
  
  4. IP Reputation:
     - Block known malicious IPs
     - AWS IP Reputation List
  
  5. Custom Rules:
     - Block specific user agents
     - Block specific paths (admin, etc.)
```

---

## Monitoring Architecture

### CloudWatch Logs

```
Log Groups:
  /ecs/phoenix-dev/portfolio
  /ecs/phoenix-staging/portfolio
  /ecs/phoenix-prod/portfolio

Retention:
  Development: 7 days
  Staging: 30 days
  Production: 90 days

Log Insights Queries:
  - Error rate analysis
  - Response time percentiles
  - Request volume trends
  - Container restart events
```

### CloudWatch Metrics

```yaml
ECS Metrics:
  - CPUUtilization
  - MemoryUtilization
  - RunningTaskCount
  - DesiredTaskCount

ALB Metrics:
  - RequestCount
  - TargetResponseTime
  - HTTPCode_Target_2XX_Count
  - HTTPCode_Target_4XX_Count
  - HTTPCode_Target_5XX_Count
  - HealthyHostCount
  - UnHealthyHostCount

Custom Metrics:
  - Application-specific metrics (if needed)
  - Business metrics (page views, etc.)
```

### CloudWatch Alarms

```yaml
Critical Alarms (SNS → Email/SMS):
  1. ECS Service Unhealthy:
     - Metric: HealthyHostCount
     - Threshold: < 1
     - Duration: 2 minutes
  
  2. High Error Rate:
     - Metric: HTTPCode_Target_5XX_Count
     - Threshold: > 10 in 5 minutes
  
  3. ECS CPU High:
     - Metric: CPUUtilization
     - Threshold: > 90%
     - Duration: 5 minutes
  
  4. ECS Memory High:
     - Metric: MemoryUtilization
     - Threshold: > 90%
     - Duration: 5 minutes

Warning Alarms:
  1. Elevated Response Time:
     - Metric: TargetResponseTime
     - Threshold: > 1 second
     - Duration: 5 minutes
  
  2. Moderate Error Rate:
     - Metric: HTTPCode_Target_4XX_Count
     - Threshold: > 50 in 5 minutes
```

### CloudWatch Dashboard

```
Dashboard: Phoenix-{Environment}-Overview

Widgets:
  Row 1: Service Health
    - ECS Running Tasks
    - ALB Healthy Targets
    - Request Count (last 24h)
  
  Row 2: Performance
    - CPU Utilization (line graph)
    - Memory Utilization (line graph)
    - Response Time (line graph)
  
  Row 3: Errors & Traffic
    - HTTP Status Codes (stacked area)
    - Error Rate (%)
    - Request Rate (req/min)
  
  Row 4: Logs
    - Recent Error Logs (log insights)
    - Container Events
```

---

## CI/CD Architecture

### Pipeline Flow

```
┌──────────────────────────────────────────────────────────────────┐
│                         CI/CD Pipeline                            │
└──────────────────────────────────────────────────────────────────┘

1. Developer Push
   ↓
   [GitHub Repository]
   ↓
   Webhook Trigger
   ↓

2. Jenkins Pipeline Start
   ↓
   ┌─────────────────────────────────────┐
   │ Stage 1: Checkout                   │
   │  - Clone repository                 │
   │  - Checkout branch                  │
   └─────────────────────────────────────┘
   ↓
   ┌─────────────────────────────────────┐
   │ Stage 2: Code Quality               │
   │  - SonarCloud scan                  │
   │  - Quality gate check               │
   │  - Security vulnerability scan      │
   └─────────────────────────────────────┘
   ↓
   ┌─────────────────────────────────────┐
   │ Stage 3: Build                      │
   │  - Install dependencies             │
   │  - Run tests (if applicable)        │
   │  - Build application                │
   └─────────────────────────────────────┘
   ↓
   ┌─────────────────────────────────────┐
   │ Stage 4: Docker Build               │
   │  - Build Docker image               │
   │  - Tag with commit SHA & latest     │
   │  - Scan image for vulnerabilities   │
   └─────────────────────────────────────┘
   ↓
   ┌─────────────────────────────────────┐
   │ Stage 5: Push to ECR                │
   │  - Authenticate to ECR              │
   │  - Push image to registry           │
   │  - Tag management                   │
   └─────────────────────────────────────┘
   ↓
   ┌─────────────────────────────────────┐
   │ Stage 6: Deploy to Dev              │
   │  - Update ECS task definition       │
   │  - Deploy to dev environment        │
   │  - Wait for deployment              │
   │  - Health check validation          │
   └─────────────────────────────────────┘
   ↓
   Manual Approval (for Staging/Prod)
   ↓
   ┌─────────────────────────────────────┐
   │ Stage 7: Deploy to Staging/Prod     │
   │  - Update ECS task definition       │
   │  - Deploy to environment            │
   │  - Monitor deployment               │
   │  - Rollback on failure              │
   └─────────────────────────────────────┘
   ↓
   ┌─────────────────────────────────────┐
   │ Stage 8: Post-Deployment            │
   │  - Send notifications               │
   │  - Update deployment logs           │
   │  - Trigger smoke tests              │
   └─────────────────────────────────────┘
```

### Branch Strategy

```
main (production)
  ↑
  merge after approval
  ↑
staging
  ↑
  merge after testing
  ↑
develop (auto-deploy to dev)
  ↑
  feature branches
```

---

## Data Flow

### Request Flow (User → Application)

```
1. User Request
   ↓
2. DNS Resolution (Route53)
   - Resolves domain to CloudFront distribution
   ↓
3. CloudFront (CDN)
   - Checks cache
   - If cached: Return content
   - If not cached: Forward to origin
   - WAF inspection
   ↓
4. Application Load Balancer
   - SSL/TLS termination
   - Health check validation
   - Route to healthy target
   ↓
5. ECS Fargate Task
   - Process request
   - Generate response
   - Log to CloudWatch
   ↓
6. Response Path (reverse)
   - Task → ALB → CloudFront → User
   - CloudFront caches (if applicable)
```

### Deployment Flow (Code → Production)

```
1. Code Commit (GitHub)
   ↓
2. Webhook → Jenkins
   ↓
3. Build & Test
   ↓
4. SonarCloud Analysis
   ↓
5. Docker Build
   ↓
6. Push to ECR
   ↓
7. Update ECS Task Definition
   ↓
8. ECS Service Update
   - Create new tasks with new image
   - Wait for health checks
   - Drain old tasks
   - Complete deployment
   ↓
9. Monitoring & Validation
```

---

## Component Specifications

### Environment-Specific Configurations

| Component | Development | Staging | Production |
|-----------|-------------|---------|------------|
| **VPC CIDR** | 10.0.0.0/16 | 10.1.0.0/16 | 10.2.0.0/16 |
| **Availability Zones** | 2 | 2 | 3 |
| **NAT Gateways** | 1 | 2 | 2-3 |
| **ECS Tasks (min/max)** | 1/3 | 1/5 | 2/10 |
| **Fargate CPU** | 256 | 256 | 512 |
| **Fargate Memory** | 512 MB | 512 MB | 1024 MB |
| **ALB** | Shared | Dedicated | Dedicated |
| **CloudFront** | Optional | Yes | Yes |
| **WAF** | No | Yes | Yes |
| **Log Retention** | 7 days | 30 days | 90 days |
| **Backup** | No | Yes | Yes |
| **Multi-AZ RDS** | No | No | N/A (static site) |

### Cost Optimization Strategies

1. **Development Environment:**
   - Single NAT Gateway
   - Minimal task count
   - Scheduled shutdown (evenings/weekends)
   - Smaller instance sizes

2. **Staging Environment:**
   - Production-like but smaller scale
   - On-demand usage
   - Shared resources where possible

3. **Production Environment:**
   - Right-sized resources
   - Auto-scaling enabled
   - Reserved capacity (if predictable)
   - CloudFront caching to reduce origin requests

### Disaster Recovery

```yaml
RTO (Recovery Time Objective): 1 hour
RPO (Recovery Point Objective): 5 minutes

Strategies:
  1. Multi-AZ Deployment:
     - Automatic failover
     - No manual intervention
  
  2. Infrastructure as Code:
     - Entire stack reproducible
     - Version controlled
     - Quick recreation in new region
  
  3. Container Images:
     - Stored in ECR (replicated)
     - Immutable and versioned
     - Quick rollback capability
  
  4. Backup Strategy:
     - Terraform state in S3 (versioned)
     - ECR image retention policy
     - Configuration in Git
```

---

## Next Steps

This detailed architecture provides the foundation for implementation. Proceed to:
- `03-FOLDER-STRUCTURE.md` - Project organization
- `04-TERRAFORM-MODULE-STRUCTURE.md` - Infrastructure code design
- `05-CICD-FLOW.md` - Pipeline implementation details
- `06-IMPLEMENTATION-ROADMAP.md` - Step-by-step execution plan
