# Project Phoenix - High-Level Architecture

## Overview
Project Phoenix is a production-grade DevOps implementation showcasing modern cloud-native practices, infrastructure as code, and automated CI/CD pipelines for deploying a personal portfolio website on AWS.

## Architecture Diagram (Conceptual)

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              USERS/INTERNET                              │
└────────────────────────────────┬────────────────────────────────────────┘
                                 │
                    ┌────────────▼────────────┐
                    │   Route53 (DNS)         │
                    │   + ACM (SSL/TLS)       │
                    └────────────┬────────────┘
                                 │
                    ┌────────────▼────────────┐
                    │   CloudFront (CDN)      │
                    │   + WAF (Security)      │
                    └────────────┬────────────┘
                                 │
                    ┌────────────▼────────────┐
                    │   Application Load      │
                    │   Balancer (ALB)        │
                    └────────────┬────────────┘
                                 │
        ┌────────────────────────┴────────────────────────┐
        │                    VPC                          │
        │  ┌──────────────────────────────────────────┐  │
        │  │         Public Subnets (Multi-AZ)        │  │
        │  │  ┌────────────┐      ┌────────────┐     │  │
        │  │  │ NAT GW AZ1 │      │ NAT GW AZ2 │     │  │
        │  │  └────────────┘      └────────────┘     │  │
        │  └──────────────────────────────────────────┘  │
        │                      │                          │
        │  ┌──────────────────▼──────────────────────┐  │
        │  │        Private Subnets (Multi-AZ)       │  │
        │  │  ┌─────────────────────────────────┐   │  │
        │  │  │   ECS Fargate Cluster           │   │  │
        │  │  │  ┌──────┐  ┌──────┐  ┌──────┐  │   │  │
        │  │  │  │Task 1│  │Task 2│  │Task N│  │   │  │
        │  │  │  └──────┘  └──────┘  └──────┘  │   │  │
        │  │  └─────────────────────────────────┘   │  │
        │  └──────────────────────────────────────────┘  │
        └─────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                         SUPPORTING SERVICES                              │
├─────────────────────────────────────────────────────────────────────────┤
│  • ECR (Container Registry)                                             │
│  • CloudWatch (Monitoring & Logs)                                       │
│  • SNS (Alerting)                                                       │
│  • Secrets Manager (Credentials)                                        │
│  • IAM (Access Control)                                                 │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                            CI/CD PIPELINE                                │
├─────────────────────────────────────────────────────────────────────────┤
│  GitHub → Jenkins → SonarCloud → Docker Build → ECR → ECS Deploy       │
└─────────────────────────────────────────────────────────────────────────┘
```

## Core Components

### 1. **Frontend Layer**
- **Technology**: Static website (HTML/CSS/JavaScript) or React-based portfolio
- **Hosting**: Containerized and deployed on ECS Fargate
- **CDN**: CloudFront for global content delivery
- **SSL/TLS**: AWS Certificate Manager (ACM)

### 2. **Network Layer**
- **VPC**: Isolated network environment per environment (dev/staging/prod)
- **Subnets**: 
  - Public subnets for ALB and NAT Gateways
  - Private subnets for ECS tasks
- **Multi-AZ**: High availability across 2+ availability zones
- **DNS**: Route53 for domain management
- **CDN**: CloudFront for edge caching and DDoS protection

### 3. **Compute Layer**
- **Container Orchestration**: ECS Fargate (serverless containers)
- **Load Balancing**: Application Load Balancer (ALB)
- **Auto Scaling**: ECS Service Auto Scaling based on CPU/Memory
- **Container Registry**: ECR for Docker images

### 4. **Security Layer**
- **WAF**: Web Application Firewall for protection against common attacks
- **IAM**: Role-based access control with least privilege
- **Secrets Manager**: Secure credential storage
- **Security Groups**: Network-level access control
- **ACM**: SSL/TLS certificate management

### 5. **Monitoring & Observability**
- **CloudWatch Logs**: Centralized logging
- **CloudWatch Metrics**: Performance monitoring
- **CloudWatch Alarms**: Threshold-based alerting
- **SNS**: Alert notifications (email/SMS)
- **Dashboards**: Custom CloudWatch dashboards

### 6. **CI/CD Pipeline**
- **Source Control**: GitHub
- **Build Server**: Jenkins (self-hosted or cloud)
- **Code Quality**: SonarCloud for static analysis
- **Containerization**: Docker
- **Deployment**: Automated ECS deployments

### 7. **Infrastructure as Code**
- **Tool**: Terraform
- **State Management**: S3 backend with DynamoDB locking
- **Modularity**: Reusable modules for each component
- **Environments**: Separate workspaces for dev/staging/prod

## Environment Strategy

### Development
- Minimal resources for cost optimization
- Single AZ deployment acceptable
- Relaxed security policies for testing
- Auto-shutdown during non-business hours

### Staging
- Production-like configuration
- Multi-AZ for testing failover
- Production security policies
- Used for final validation

### Production
- Full high-availability setup
- Multi-AZ deployment mandatory
- Strict security policies
- Auto-scaling enabled
- Full monitoring and alerting

## Key Design Principles

1. **Infrastructure as Code**: Everything defined in Terraform
2. **Immutable Infrastructure**: Container-based deployments
3. **High Availability**: Multi-AZ deployment
4. **Security First**: Defense in depth approach
5. **Automation**: Fully automated CI/CD pipeline
6. **Observability**: Comprehensive monitoring and logging
7. **Cost Optimization**: Right-sizing and auto-scaling
8. **Scalability**: Horizontal scaling capability

## Technology Stack Summary

| Layer | Technology |
|-------|-----------|
| Frontend | HTML/CSS/JS or React |
| Container Runtime | Docker |
| Orchestration | ECS Fargate |
| Load Balancer | Application Load Balancer |
| CDN | CloudFront |
| DNS | Route53 |
| IaC | Terraform |
| CI/CD | Jenkins + GitHub |
| Code Quality | SonarCloud |
| Registry | ECR |
| Monitoring | CloudWatch |
| Alerting | SNS |
| Security | WAF, ACM, IAM, Secrets Manager |
| Cloud Provider | AWS |

## Benefits of This Architecture

1. **Scalability**: Auto-scaling at multiple layers (ECS, ALB)
2. **Reliability**: Multi-AZ deployment ensures high availability
3. **Security**: Multiple security layers (WAF, Security Groups, IAM)
4. **Performance**: CloudFront CDN for global low-latency access
5. **Cost-Effective**: Fargate eliminates EC2 management overhead
6. **Maintainability**: IaC enables version control and reproducibility
7. **Observability**: Comprehensive monitoring and alerting
8. **Automation**: Fully automated deployment pipeline

## Next Steps

Refer to the following documents for detailed implementation:
- `02-DETAILED-ARCHITECTURE.md` - Component-level architecture
- `03-FOLDER-STRUCTURE.md` - Project organization
- `04-TERRAFORM-MODULE-STRUCTURE.md` - IaC design
- `05-CICD-FLOW.md` - Pipeline details
- `06-IMPLEMENTATION-ROADMAP.md` - Phase-wise execution plan
