# Project Phoenix - Terraform Module Structure

## Overview

This document provides detailed specifications for each Terraform module, including inputs, outputs, resources, and usage examples.

## Table of Contents

1. [Module Design Principles](#module-design-principles)
2. [Networking Module](#networking-module)
3. [Security Module](#security-module)
4. [IAM Module](#iam-module)
5. [ECR Module](#ecr-module)
6. [ECS Module](#ecs-module)
7. [ALB Module](#alb-module)
8. [ACM Module](#acm-module)
9. [Route53 Module](#route53-module)
10. [CloudFront Module](#cloudfront-module)
11. [WAF Module](#waf-module)
12. [Monitoring Module](#monitoring-module)
13. [Environment Configuration](#environment-configuration)

---

## Module Design Principles

### 1. **Single Responsibility**
Each module manages a specific AWS service or logical grouping of resources.

### 2. **Reusability**
Modules are environment-agnostic and configurable via variables.

### 3. **Composability**
Modules can be combined to build complete environments.

### 4. **Documentation**
Each module includes a README with usage examples.

### 5. **Versioning**
Modules follow semantic versioning for stability.

---

## Networking Module

**Path:** `terraform/modules/networking/`

### Purpose
Creates VPC, subnets, route tables, Internet Gateway, and NAT Gateways.

### Resources Created
- VPC
- Public Subnets (Multi-AZ)
- Private Subnets (Multi-AZ)
- Internet Gateway
- NAT Gateways (one per AZ)
- Route Tables
- Route Table Associations
- VPC Flow Logs (optional)

### Input Variables

```hcl
variable "project_name" {
  description = "Project name for resource naming"
  type        = string
}

variable "environment" {
  description = "Environment name (dev, staging, prod)"
  type        = string
}

variable "vpc_cidr" {
  description = "CIDR block for VPC"
  type        = string
  default     = "10.0.0.0/16"
}

variable "availability_zones" {
  description = "List of availability zones"
  type        = list(string)
}

variable "public_subnet_cidrs" {
  description = "CIDR blocks for public subnets"
  type        = list(string)
}

variable "private_subnet_cidrs" {
  description = "CIDR blocks for private subnets"
  type        = list(string)
}

variable "enable_nat_gateway" {
  description = "Enable NAT Gateway for private subnets"
  type        = bool
  default     = true
}

variable "single_nat_gateway" {
  description = "Use single NAT Gateway for all AZs (cost optimization)"
  type        = bool
  default     = false
}

variable "enable_dns_hostnames" {
  description = "Enable DNS hostnames in VPC"
  type        = bool
  default     = true
}

variable "enable_dns_support" {
  description = "Enable DNS support in VPC"
  type        = bool
  default     = true
}

variable "enable_flow_logs" {
  description = "Enable VPC Flow Logs"
  type        = bool
  default     = false
}

variable "tags" {
  description = "Additional tags for resources"
  type        = map(string)
  default     = {}
}
```

### Outputs

```hcl
output "vpc_id" {
  description = "ID of the VPC"
  value       = aws_vpc.main.id
}

output "vpc_cidr" {
  description = "CIDR block of the VPC"
  value       = aws_vpc.main.cidr_block
}

output "public_subnet_ids" {
  description = "List of public subnet IDs"
  value       = aws_subnet.public[*].id
}

output "private_subnet_ids" {
  description = "List of private subnet IDs"
  value       = aws_subnet.private[*].id
}

output "nat_gateway_ids" {
  description = "List of NAT Gateway IDs"
  value       = aws_nat_gateway.main[*].id
}

output "internet_gateway_id" {
  description = "ID of the Internet Gateway"
  value       = aws_internet_gateway.main.id
}

output "public_route_table_id" {
  description = "ID of the public route table"
  value       = aws_route_table.public.id
}

output "private_route_table_ids" {
  description = "List of private route table IDs"
  value       = aws_route_table.private[*].id
}
```

### Usage Example

```hcl
module "networking" {
  source = "../../modules/networking"

  project_name       = "phoenix"
  environment        = "dev"
  vpc_cidr          = "10.0.0.0/16"
  availability_zones = ["us-east-1a", "us-east-1b"]
  
  public_subnet_cidrs  = ["10.0.1.0/24", "10.0.2.0/24"]
  private_subnet_cidrs = ["10.0.11.0/24", "10.0.12.0/24"]
  
  enable_nat_gateway   = true
  single_nat_gateway   = true  # Cost optimization for dev
  enable_flow_logs     = false
  
  tags = {
    ManagedBy = "Terraform"
    Project   = "Phoenix"
  }
}
```

---

## Security Module

**Path:** `terraform/modules/security/`

### Purpose
Creates security groups for ALB, ECS, and other resources.

### Resources Created
- ALB Security Group
- ECS Security Group
- Security Group Rules

### Input Variables

```hcl
variable "project_name" {
  description = "Project name for resource naming"
  type        = string
}

variable "environment" {
  description = "Environment name"
  type        = string
}

variable "vpc_id" {
  description = "VPC ID where security groups will be created"
  type        = string
}

variable "alb_ingress_cidr_blocks" {
  description = "CIDR blocks allowed to access ALB"
  type        = list(string)
  default     = ["0.0.0.0/0"]
}

variable "container_port" {
  description = "Port on which container listens"
  type        = number
  default     = 80
}

variable "tags" {
  description = "Additional tags"
  type        = map(string)
  default     = {}
}
```

### Outputs

```hcl
output "alb_security_group_id" {
  description = "Security group ID for ALB"
  value       = aws_security_group.alb.id
}

output "ecs_security_group_id" {
  description = "Security group ID for ECS tasks"
  value       = aws_security_group.ecs.id
}
```

### Usage Example

```hcl
module "security" {
  source = "../../modules/security"

  project_name = "phoenix"
  environment  = "dev"
  vpc_id       = module.networking.vpc_id
  
  container_port = 80
  
  tags = {
    ManagedBy = "Terraform"
  }
}
```

---

## IAM Module

**Path:** `terraform/modules/iam/`

### Purpose
Creates IAM roles and policies for ECS tasks and CI/CD.

### Resources Created
- ECS Task Execution Role
- ECS Task Role
- IAM Policies
- Policy Attachments

### Input Variables

```hcl
variable "project_name" {
  description = "Project name for resource naming"
  type        = string
}

variable "environment" {
  description = "Environment name"
  type        = string
}

variable "ecr_repository_arns" {
  description = "List of ECR repository ARNs"
  type        = list(string)
  default     = []
}

variable "secrets_arns" {
  description = "List of Secrets Manager ARNs"
  type        = list(string)
  default     = []
}

variable "additional_task_policy_arns" {
  description = "Additional policy ARNs to attach to task role"
  type        = list(string)
  default     = []
}

variable "tags" {
  description = "Additional tags"
  type        = map(string)
  default     = {}
}
```

### Outputs

```hcl
output "ecs_task_execution_role_arn" {
  description = "ARN of ECS task execution role"
  value       = aws_iam_role.ecs_task_execution.arn
}

output "ecs_task_role_arn" {
  description = "ARN of ECS task role"
  value       = aws_iam_role.ecs_task.arn
}

output "ecs_task_execution_role_name" {
  description = "Name of ECS task execution role"
  value       = aws_iam_role.ecs_task_execution.name
}

output "ecs_task_role_name" {
  description = "Name of ECS task role"
  value       = aws_iam_role.ecs_task.name
}
```

---

## ECR Module

**Path:** `terraform/modules/ecr/`

### Purpose
Creates ECR repository for Docker images.

### Resources Created
- ECR Repository
- Lifecycle Policy
- Repository Policy (optional)

### Input Variables

```hcl
variable "repository_name" {
  description = "Name of the ECR repository"
  type        = string
}

variable "image_tag_mutability" {
  description = "Image tag mutability setting"
  type        = string
  default     = "MUTABLE"
}

variable "scan_on_push" {
  description = "Enable image scanning on push"
  type        = bool
  default     = true
}

variable "lifecycle_policy" {
  description = "Lifecycle policy for images"
  type        = string
  default     = ""
}

variable "tags" {
  description = "Additional tags"
  type        = map(string)
  default     = {}
}
```

### Outputs

```hcl
output "repository_url" {
  description = "URL of the ECR repository"
  value       = aws_ecr_repository.main.repository_url
}

output "repository_arn" {
  description = "ARN of the ECR repository"
  value       = aws_ecr_repository.main.arn
}

output "repository_name" {
  description = "Name of the ECR repository"
  value       = aws_ecr_repository.main.name
}
```

### Default Lifecycle Policy

```json
{
  "rules": [
    {
      "rulePriority": 1,
      "description": "Keep last 10 images",
      "selection": {
        "tagStatus": "any",
        "countType": "imageCountMoreThan",
        "countNumber": 10
      },
      "action": {
        "type": "expire"
      }
    }
  ]
}
```

---

## ECS Module

**Path:** `terraform/modules/ecs/`

### Purpose
Creates ECS cluster, service, and task definition.

### Resources Created
- ECS Cluster
- ECS Task Definition
- ECS Service
- Auto Scaling Target
- Auto Scaling Policies
- CloudWatch Log Group

### Input Variables

```hcl
variable "project_name" {
  description = "Project name"
  type        = string
}

variable "environment" {
  description = "Environment name"
  type        = string
}

variable "vpc_id" {
  description = "VPC ID"
  type        = string
}

variable "private_subnet_ids" {
  description = "List of private subnet IDs"
  type        = list(string)
}

variable "security_group_ids" {
  description = "List of security group IDs"
  type        = list(string)
}

variable "target_group_arn" {
  description = "ARN of ALB target group"
  type        = string
}

variable "container_name" {
  description = "Name of the container"
  type        = string
}

variable "container_image" {
  description = "Docker image URL"
  type        = string
}

variable "container_port" {
  description = "Port on which container listens"
  type        = number
  default     = 80
}

variable "cpu" {
  description = "CPU units for task (256, 512, 1024, etc.)"
  type        = number
  default     = 256
}

variable "memory" {
  description = "Memory for task in MB (512, 1024, 2048, etc.)"
  type        = number
  default     = 512
}

variable "desired_count" {
  description = "Desired number of tasks"
  type        = number
  default     = 2
}

variable "min_capacity" {
  description = "Minimum number of tasks"
  type        = number
  default     = 1
}

variable "max_capacity" {
  description = "Maximum number of tasks"
  type        = number
  default     = 10
}

variable "task_execution_role_arn" {
  description = "ARN of task execution role"
  type        = string
}

variable "task_role_arn" {
  description = "ARN of task role"
  type        = string
}

variable "environment_variables" {
  description = "Environment variables for container"
  type        = list(object({
    name  = string
    value = string
  }))
  default = []
}

variable "secrets" {
  description = "Secrets from Secrets Manager"
  type        = list(object({
    name      = string
    valueFrom = string
  }))
  default = []
}

variable "health_check_path" {
  description = "Health check path"
  type        = string
  default     = "/"
}

variable "log_retention_days" {
  description = "CloudWatch log retention in days"
  type        = number
  default     = 7
}

variable "enable_autoscaling" {
  description = "Enable auto scaling"
  type        = bool
  default     = true
}

variable "cpu_target_value" {
  description = "Target CPU utilization for auto scaling"
  type        = number
  default     = 70
}

variable "memory_target_value" {
  description = "Target memory utilization for auto scaling"
  type        = number
  default     = 80
}

variable "tags" {
  description = "Additional tags"
  type        = map(string)
  default     = {}
}
```

### Outputs

```hcl
output "cluster_id" {
  description = "ID of ECS cluster"
  value       = aws_ecs_cluster.main.id
}

output "cluster_name" {
  description = "Name of ECS cluster"
  value       = aws_ecs_cluster.main.name
}

output "service_id" {
  description = "ID of ECS service"
  value       = aws_ecs_service.main.id
}

output "service_name" {
  description = "Name of ECS service"
  value       = aws_ecs_service.main.name
}

output "task_definition_arn" {
  description = "ARN of task definition"
  value       = aws_ecs_task_definition.main.arn
}

output "log_group_name" {
  description = "Name of CloudWatch log group"
  value       = aws_cloudwatch_log_group.main.name
}
```

---

## ALB Module

**Path:** `terraform/modules/alb/`

### Purpose
Creates Application Load Balancer with listeners and target groups.

### Resources Created
- Application Load Balancer
- Target Group
- HTTP Listener (redirect to HTTPS)
- HTTPS Listener
- Listener Rules

### Input Variables

```hcl
variable "project_name" {
  description = "Project name"
  type        = string
}

variable "environment" {
  description = "Environment name"
  type        = string
}

variable "vpc_id" {
  description = "VPC ID"
  type        = string
}

variable "public_subnet_ids" {
  description = "List of public subnet IDs"
  type        = list(string)
}

variable "security_group_ids" {
  description = "List of security group IDs"
  type        = list(string)
}

variable "certificate_arn" {
  description = "ARN of ACM certificate"
  type        = string
  default     = ""
}

variable "target_port" {
  description = "Port for target group"
  type        = number
  default     = 80
}

variable "health_check_path" {
  description = "Health check path"
  type        = string
  default     = "/"
}

variable "health_check_interval" {
  description = "Health check interval in seconds"
  type        = number
  default     = 30
}

variable "health_check_timeout" {
  description = "Health check timeout in seconds"
  type        = number
  default     = 5
}

variable "healthy_threshold" {
  description = "Healthy threshold count"
  type        = number
  default     = 2
}

variable "unhealthy_threshold" {
  description = "Unhealthy threshold count"
  type        = number
  default     = 3
}

variable "deregistration_delay" {
  description = "Deregistration delay in seconds"
  type        = number
  default     = 30
}

variable "enable_deletion_protection" {
  description = "Enable deletion protection"
  type        = bool
  default     = false
}

variable "idle_timeout" {
  description = "Idle timeout in seconds"
  type        = number
  default     = 60
}

variable "tags" {
  description = "Additional tags"
  type        = map(string)
  default     = {}
}
```

### Outputs

```hcl
output "alb_id" {
  description = "ID of the ALB"
  value       = aws_lb.main.id
}

output "alb_arn" {
  description = "ARN of the ALB"
  value       = aws_lb.main.arn
}

output "alb_dns_name" {
  description = "DNS name of the ALB"
  value       = aws_lb.main.dns_name
}

output "alb_zone_id" {
  description = "Zone ID of the ALB"
  value       = aws_lb.main.zone_id
}

output "target_group_arn" {
  description = "ARN of the target group"
  value       = aws_lb_target_group.main.arn
}

output "http_listener_arn" {
  description = "ARN of HTTP listener"
  value       = aws_lb_listener.http.arn
}

output "https_listener_arn" {
  description = "ARN of HTTPS listener"
  value       = try(aws_lb_listener.https[0].arn, "")
}
```

---

## ACM Module

**Path:** `terraform/modules/acm/`

### Purpose
Creates and validates SSL/TLS certificates.

### Resources Created
- ACM Certificate
- Route53 validation records

### Input Variables

```hcl
variable "domain_name" {
  description = "Primary domain name"
  type        = string
}

variable "subject_alternative_names" {
  description = "Additional domain names"
  type        = list(string)
  default     = []
}

variable "zone_id" {
  description = "Route53 hosted zone ID for validation"
  type        = string
}

variable "validation_method" {
  description = "Validation method (DNS or EMAIL)"
  type        = string
  default     = "DNS"
}

variable "tags" {
  description = "Additional tags"
  type        = map(string)
  default     = {}
}
```

### Outputs

```hcl
output "certificate_arn" {
  description = "ARN of the certificate"
  value       = aws_acm_certificate.main.arn
}

output "certificate_domain_name" {
  description = "Domain name of the certificate"
  value       = aws_acm_certificate.main.domain_name
}

output "certificate_status" {
  description = "Status of the certificate"
  value       = aws_acm_certificate.main.status
}
```

---

## Route53 Module

**Path:** `terraform/modules/route53/`

### Purpose
Creates DNS records for the application.

### Resources Created
- Route53 A Record (alias to ALB/CloudFront)
- Route53 AAAA Record (IPv6, optional)

### Input Variables

```hcl
variable "zone_id" {
  description = "Route53 hosted zone ID"
  type        = string
}

variable "domain_name" {
  description = "Domain name for the record"
  type        = string
}

variable "alias_name" {
  description = "DNS name of the alias target (ALB or CloudFront)"
  type        = string
}

variable "alias_zone_id" {
  description = "Zone ID of the alias target"
  type        = string
}

variable "evaluate_target_health" {
  description = "Evaluate target health"
  type        = bool
  default     = true
}
```

### Outputs

```hcl
output "fqdn" {
  description = "Fully qualified domain name"
  value       = aws_route53_record.main.fqdn
}

output "record_name" {
  description = "Name of the DNS record"
  value       = aws_route53_record.main.name
}
```

---

## CloudFront Module

**Path:** `terraform/modules/cloudfront/`

### Purpose
Creates CloudFront distribution for CDN.

### Resources Created
- CloudFront Distribution
- Origin Access Identity (if needed)

### Input Variables

```hcl
variable "project_name" {
  description = "Project name"
  type        = string
}

variable "environment" {
  description = "Environment name"
  type        = string
}

variable "domain_name" {
  description = "Custom domain name"
  type        = string
}

variable "certificate_arn" {
  description = "ARN of ACM certificate (must be in us-east-1)"
  type        = string
}

variable "origin_domain_name" {
  description = "Domain name of origin (ALB)"
  type        = string
}

variable "origin_id" {
  description = "Unique identifier for origin"
  type        = string
  default     = "alb-origin"
}

variable "price_class" {
  description = "CloudFront price class"
  type        = string
  default     = "PriceClass_100"
}

variable "min_ttl" {
  description = "Minimum TTL"
  type        = number
  default     = 0
}

variable "default_ttl" {
  description = "Default TTL"
  type        = number
  default     = 3600
}

variable "max_ttl" {
  description = "Maximum TTL"
  type        = number
  default     = 86400
}

variable "web_acl_id" {
  description = "WAF Web ACL ID"
  type        = string
  default     = ""
}

variable "tags" {
  description = "Additional tags"
  type        = map(string)
  default     = {}
}
```

### Outputs

```hcl
output "distribution_id" {
  description = "ID of CloudFront distribution"
  value       = aws_cloudfront_distribution.main.id
}

output "distribution_arn" {
  description = "ARN of CloudFront distribution"
  value       = aws_cloudfront_distribution.main.arn
}

output "distribution_domain_name" {
  description = "Domain name of CloudFront distribution"
  value       = aws_cloudfront_distribution.main.domain_name
}

output "distribution_hosted_zone_id" {
  description = "Hosted zone ID of CloudFront distribution"
  value       = aws_cloudfront_distribution.main.hosted_zone_id
}
```

---

## WAF Module

**Path:** `terraform/modules/waf/`

### Purpose
Creates WAF Web ACL with security rules.

### Resources Created
- WAF Web ACL
- WAF Rules
- Rate Limiting Rules

### Input Variables

```hcl
variable "project_name" {
  description = "Project name"
  type        = string
}

variable "environment" {
  description = "Environment name"
  type        = string
}

variable "scope" {
  description = "Scope of WAF (REGIONAL or CLOUDFRONT)"
  type        = string
  default     = "REGIONAL"
}

variable "rate_limit" {
  description = "Rate limit per 5 minutes"
  type        = number
  default     = 2000
}

variable "enable_aws_managed_rules" {
  description = "Enable AWS managed rule sets"
  type        = bool
  default     = true
}

variable "blocked_countries" {
  description = "List of country codes to block"
  type        = list(string)
  default     = []
}

variable "tags" {
  description = "Additional tags"
  type        = map(string)
  default     = {}
}
```

### Outputs

```hcl
output "web_acl_id" {
  description = "ID of WAF Web ACL"
  value       = aws_wafv2_web_acl.main.id
}

output "web_acl_arn" {
  description = "ARN of WAF Web ACL"
  value       = aws_wafv2_web_acl.main.arn
}
```

---

## Monitoring Module

**Path:** `terraform/modules/monitoring/`

### Purpose
Creates CloudWatch alarms, SNS topics, and dashboards.

### Resources Created
- SNS Topic
- SNS Subscriptions
- CloudWatch Alarms
- CloudWatch Dashboard

### Input Variables

```hcl
variable "project_name" {
  description = "Project name"
  type        = string
}

variable "environment" {
  description = "Environment name"
  type        = string
}

variable "alarm_email" {
  description = "Email address for alarm notifications"
  type        = string
}

variable "ecs_cluster_name" {
  description = "Name of ECS cluster"
  type        = string
}

variable "ecs_service_name" {
  description = "Name of ECS service"
  type        = string
}

variable "alb_arn_suffix" {
  description = "ARN suffix of ALB"
  type        = string
}

variable "target_group_arn_suffix" {
  description = "ARN suffix of target group"
  type        = string
}

variable "cpu_threshold" {
  description = "CPU utilization threshold"
  type        = number
  default     = 80
}

variable "memory_threshold" {
  description = "Memory utilization threshold"
  type        = number
  default     = 80
}

variable "tags" {
  description = "Additional tags"
  type        = map(string)
  default     = {}
}
```

### Outputs

```hcl
output "sns_topic_arn" {
  description = "ARN of SNS topic"
  value       = aws_sns_topic.alerts.arn
}

output "dashboard_name" {
  description = "Name of CloudWatch dashboard"
  value       = aws_cloudwatch_dashboard.main.dashboard_name
}
```

---

## Environment Configuration

### Development Environment

**File:** `terraform/environments/dev/main.tf`

```hcl
terraform {
  required_version = ">= 1.0"
  
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
  
  backend "s3" {
    bucket         = "phoenix-terraform-state"
    key            = "dev/terraform.tfstate"
    region         = "us-east-1"
    encrypt        = true
    dynamodb_table = "phoenix-terraform-locks"
  }
}

provider "aws" {
  region = var.aws_region
  
  default_tags {
    tags = {
      Project     = "Phoenix"
      Environment = "dev"
      ManagedBy   = "Terraform"
    }
  }
}

# Networking
module "networking" {
  source = "../../modules/networking"
  
  project_name         = var.project_name
  environment          = var.environment
  vpc_cidr            = var.vpc_cidr
  availability_zones   = var.availability_zones
  public_subnet_cidrs  = var.public_subnet_cidrs
  private_subnet_cidrs = var.private_subnet_cidrs
  single_nat_gateway   = true  # Cost optimization
}

# Security Groups
module "security" {
  source = "../../modules/security"
  
  project_name   = var.project_name
  environment    = var.environment
  vpc_id         = module.networking.vpc_id
  container_port = var.container_port
}

# IAM Roles
module "iam" {
  source = "../../modules/iam"
  
  project_name = var.project_name
  environment  = var.environment
}

# ECR Repository
module "ecr" {
  source = "../../modules/ecr"
  
  repository_name = "${var.project_name}-${var.environment}"
  scan_on_push    = true
}

# Application Load Balancer
module "alb" {
  source = "../../modules/alb"
  
  project_name       = var.project_name
  environment        = var.environment
  vpc_id             = module.networking.vpc_id
  public_subnet_ids  = module.networking.public_subnet_ids
  security_group_ids = [module.security.alb_security_group_id]
  target_port        = var.container_port
}

# ECS Cluster and Service
module "ecs" {
  source = "../../modules/ecs"
  
  project_name            = var.project_name
  environment             = var.environment
  vpc_id                  = module.networking.vpc_id
  private_subnet_ids      = module.networking.private_subnet_ids
  security_group_ids      = [module.security.ecs_security_group_id]
  target_group_arn        = module.alb.target_group_arn
  container_name          = var.container_name
  container_image         = "${module.ecr.repository_url}:latest"
  container_port          = var.container_port
  cpu                     = 256
  memory                  = 512
  desired_count           = 1
  min_capacity            = 1
  max_capacity            = 3
  task_execution_role_arn = module.iam.ecs_task_execution_role_arn
  task_role_arn           = module.iam.ecs_task_role_arn
}

# Monitoring
module "monitoring" {
  source = "../../modules/monitoring"
  
  project_name              = var.project_name
  environment               = var.environment
  alarm_email               = var.alarm_email
  ecs_cluster_name          = module.ecs.cluster_name
  ecs_service_name          = module.ecs.service_name
  alb_arn_suffix            = module.alb.alb_arn
  target_group_arn_suffix   = module.alb.target_group_arn
}
```

### Production Environment Differences

**File:** `terraform/environments/prod/main.tf`

Key differences for production:
- `single_nat_gateway = false` (Multi-AZ NAT)
- Higher CPU/Memory (512/1024)
- Higher min/max capacity (2/10)
- Enable CloudFront
- Enable WAF
- Longer log retention (90 days)
- Enable deletion protection

---

## Next Steps

Refer to:
- `05-CICD-FLOW.md` - CI/CD pipeline details
- `06-IMPLEMENTATION-ROADMAP.md` - Implementation guide
