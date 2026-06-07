# Project Phoenix - Folder Structure

## Complete Project Structure

```
project-phoenix/
│
├── .github/                          # GitHub specific files
│   └── workflows/                    # GitHub Actions (optional, if using)
│       └── terraform-validate.yml    # Terraform validation workflow
│
├── docs/                             # Documentation
│   ├── 01-HIGH-LEVEL-ARCHITECTURE.md
│   ├── 02-DETAILED-ARCHITECTURE.md
│   ├── 03-FOLDER-STRUCTURE.md
│   ├── 04-TERRAFORM-MODULE-STRUCTURE.md
│   ├── 05-CICD-FLOW.md
│   ├── 06-IMPLEMENTATION-ROADMAP.md
│   ├── diagrams/                     # Architecture diagrams
│   │   ├── high-level-architecture.png
│   │   ├── network-diagram.png
│   │   ├── cicd-pipeline.png
│   │   └── security-layers.png
│   └── runbooks/                     # Operational runbooks
│       ├── deployment.md
│       ├── rollback.md
│       ├── troubleshooting.md
│       └── disaster-recovery.md
│
├── frontend/                         # Frontend application
│   ├── public/                       # Static assets
│   │   ├── index.html
│   │   ├── favicon.ico
│   │   ├── images/
│   │   └── assets/
│   ├── src/                          # Source code (if using React/Vue)
│   │   ├── components/
│   │   ├── pages/
│   │   ├── styles/
│   │   ├── App.js
│   │   └── index.js
│   ├── Dockerfile                    # Container definition
│   ├── .dockerignore                 # Docker ignore file
│   ├── nginx.conf                    # Nginx configuration (if using)
│   ├── package.json                  # Dependencies (if using npm)
│   ├── package-lock.json
│   └── README.md                     # Frontend documentation
│
├── terraform/                        # Infrastructure as Code
│   ├── environments/                 # Environment-specific configurations
│   │   ├── dev/
│   │   │   ├── main.tf              # Main configuration for dev
│   │   │   ├── variables.tf         # Dev-specific variables
│   │   │   ├── terraform.tfvars     # Dev variable values
│   │   │   ├── backend.tf           # S3 backend configuration
│   │   │   └── outputs.tf           # Dev outputs
│   │   ├── staging/
│   │   │   ├── main.tf
│   │   │   ├── variables.tf
│   │   │   ├── terraform.tfvars
│   │   │   ├── backend.tf
│   │   │   └── outputs.tf
│   │   └── prod/
│   │       ├── main.tf
│   │       ├── variables.tf
│   │       ├── terraform.tfvars
│   │       ├── backend.tf
│   │       └── outputs.tf
│   │
│   ├── modules/                      # Reusable Terraform modules
│   │   ├── networking/               # VPC, Subnets, etc.
│   │   │   ├── main.tf
│   │   │   ├── variables.tf
│   │   │   ├── outputs.tf
│   │   │   └── README.md
│   │   ├── security/                 # Security Groups, WAF, etc.
│   │   │   ├── main.tf
│   │   │   ├── variables.tf
│   │   │   ├── outputs.tf
│   │   │   └── README.md
│   │   ├── ecs/                      # ECS Cluster, Service, Task
│   │   │   ├── main.tf
│   │   │   ├── variables.tf
│   │   │   ├── outputs.tf
│   │   │   └── README.md
│   │   ├── alb/                      # Application Load Balancer
│   │   │   ├── main.tf
│   │   │   ├── variables.tf
│   │   │   ├── outputs.tf
│   │   │   └── README.md
│   │   ├── ecr/                      # Elastic Container Registry
│   │   │   ├── main.tf
│   │   │   ├── variables.tf
│   │   │   ├── outputs.tf
│   │   │   └── README.md
│   │   ├── cloudfront/               # CloudFront Distribution
│   │   │   ├── main.tf
│   │   │   ├── variables.tf
│   │   │   ├── outputs.tf
│   │   │   └── README.md
│   │   ├── route53/                  # DNS Configuration
│   │   │   ├── main.tf
│   │   │   ├── variables.tf
│   │   │   ├── outputs.tf
│   │   │   └── README.md
│   │   ├── acm/                      # SSL/TLS Certificates
│   │   │   ├── main.tf
│   │   │   ├── variables.tf
│   │   │   ├── outputs.tf
│   │   │   └── README.md
│   │   ├── monitoring/               # CloudWatch, SNS
│   │   │   ├── main.tf
│   │   │   ├── variables.tf
│   │   │   ├── outputs.tf
│   │   │   └── README.md
│   │   ├── iam/                      # IAM Roles and Policies
│   │   │   ├── main.tf
│   │   │   ├── variables.tf
│   │   │   ├── outputs.tf
│   │   │   └── README.md
│   │   └── waf/                      # Web Application Firewall
│   │       ├── main.tf
│   │       ├── variables.tf
│   │       ├── outputs.tf
│   │       └── README.md
│   │
│   ├── global/                       # Global resources (shared across envs)
│   │   ├── s3-backend/              # Terraform state backend
│   │   │   ├── main.tf
│   │   │   ├── variables.tf
│   │   │   └── outputs.tf
│   │   └── iam-users/               # IAM users for CI/CD
│   │       ├── main.tf
│   │       ├── variables.tf
│   │       └── outputs.tf
│   │
│   ├── scripts/                      # Helper scripts
│   │   ├── init-backend.sh          # Initialize S3 backend
│   │   ├── plan-all.sh              # Plan all environments
│   │   ├── apply-env.sh             # Apply specific environment
│   │   ├── destroy-env.sh           # Destroy specific environment
│   │   └── validate-all.sh          # Validate all configurations
│   │
│   └── README.md                     # Terraform documentation
│
├── jenkins/                          # Jenkins CI/CD configuration
│   ├── Jenkinsfile                   # Main pipeline definition
│   ├── Jenkinsfile.dev              # Dev-specific pipeline
│   ├── Jenkinsfile.staging          # Staging-specific pipeline
│   ├── Jenkinsfile.prod             # Production-specific pipeline
│   ├── docker/                       # Jenkins Docker setup (if self-hosted)
│   │   ├── Dockerfile
│   │   ├── plugins.txt              # Jenkins plugins
│   │   └── docker-compose.yml       # Local Jenkins setup
│   ├── scripts/                      # Pipeline helper scripts
│   │   ├── build.sh                 # Build script
│   │   ├── test.sh                  # Test script
│   │   ├── deploy.sh                # Deployment script
│   │   ├── rollback.sh              # Rollback script
│   │   └── sonar-scan.sh            # SonarCloud scan script
│   └── README.md                     # Jenkins documentation
│
├── scripts/                          # Project-wide utility scripts
│   ├── setup/                        # Initial setup scripts
│   │   ├── install-dependencies.sh
│   │   ├── configure-aws.sh
│   │   └── setup-local-env.sh
│   ├── deployment/                   # Deployment utilities
│   │   ├── deploy-to-env.sh
│   │   ├── health-check.sh
│   │   └── smoke-test.sh
│   └── monitoring/                   # Monitoring utilities
│       ├── check-logs.sh
│       ├── get-metrics.sh
│       └── alert-test.sh
│
├── tests/                            # Testing
│   ├── unit/                         # Unit tests
│   ├── integration/                  # Integration tests
│   ├── e2e/                          # End-to-end tests
│   └── load/                         # Load/performance tests
│
├── .gitignore                        # Git ignore file
├── .env.example                      # Environment variables template
├── README.md                         # Project README
├── LICENSE                           # License file
├── CHANGELOG.md                      # Change log
└── Makefile                          # Common commands

```

## Detailed Directory Descriptions

### 1. Root Level Files

| File | Purpose |
|------|---------|
| **README.md** | Project overview, setup instructions, architecture summary |
| **.gitignore** | Excludes sensitive files, build artifacts, terraform state |
| **.env.example** | Template for environment variables (AWS credentials, etc.) |
| **Makefile** | Common commands (build, deploy, test, clean) |
| **LICENSE** | Project license |
| **CHANGELOG.md** | Version history and changes |

### 2. Documentation (`docs/`)

**Purpose:** Centralized documentation for architecture, operations, and procedures.

**Contents:**
- Architecture documents (current files)
- Diagrams (network, security, CI/CD)
- Runbooks for operations
- Troubleshooting guides
- API documentation (if applicable)

### 3. Frontend (`frontend/`)

**Purpose:** Portfolio website source code and containerization.

**Key Files:**
- `Dockerfile`: Multi-stage build for optimized container
- `nginx.conf`: Web server configuration
- `package.json`: Dependencies and build scripts
- Source code organized by components/pages

**Build Output:** Docker image pushed to ECR

### 4. Terraform (`terraform/`)

**Purpose:** Infrastructure as Code for all AWS resources.

#### 4.1 Environments (`terraform/environments/`)

**Structure:**
```
environments/
├── dev/
├── staging/
└── prod/
```

**Each environment contains:**
- `main.tf`: Calls modules with environment-specific parameters
- `variables.tf`: Variable declarations
- `terraform.tfvars`: Actual values (gitignored for sensitive data)
- `backend.tf`: S3 backend configuration
- `outputs.tf`: Output values

#### 4.2 Modules (`terraform/modules/`)

**Reusable components:**
- **networking**: VPC, subnets, route tables, NAT gateways, IGW
- **security**: Security groups, NACLs, WAF rules
- **ecs**: ECS cluster, service, task definitions, auto-scaling
- **alb**: Load balancer, listeners, target groups
- **ecr**: Container registry with lifecycle policies
- **cloudfront**: CDN distribution and cache behaviors
- **route53**: DNS zones and records
- **acm**: SSL/TLS certificates
- **monitoring**: CloudWatch logs, metrics, alarms, dashboards
- **iam**: Roles, policies, instance profiles
- **waf**: Web application firewall rules

#### 4.3 Global (`terraform/global/`)

**Shared resources:**
- S3 bucket for Terraform state
- DynamoDB table for state locking
- IAM users for CI/CD
- Shared ECR repositories

#### 4.4 Scripts (`terraform/scripts/`)

**Helper scripts:**
- `init-backend.sh`: Create S3 backend
- `plan-all.sh`: Plan changes for all environments
- `apply-env.sh`: Apply changes to specific environment
- `destroy-env.sh`: Destroy environment (with confirmation)
- `validate-all.sh`: Validate all Terraform code

### 5. Jenkins (`jenkins/`)

**Purpose:** CI/CD pipeline definitions and configurations.

**Key Files:**
- `Jenkinsfile`: Main declarative pipeline
- Environment-specific Jenkinsfiles for different deployment strategies
- Helper scripts for build, test, deploy operations
- Docker setup for self-hosted Jenkins (optional)

**Pipeline Stages:**
1. Checkout
2. Code Quality (SonarCloud)
3. Build
4. Test
5. Docker Build
6. Push to ECR
7. Deploy to Environment
8. Post-deployment validation

### 6. Scripts (`scripts/`)

**Purpose:** Utility scripts for various operations.

**Categories:**
- **setup/**: Initial project setup
- **deployment/**: Deployment helpers
- **monitoring/**: Monitoring and alerting utilities

### 7. Tests (`tests/`)

**Purpose:** Automated testing at various levels.

**Types:**
- **unit/**: Component-level tests
- **integration/**: Service integration tests
- **e2e/**: End-to-end user flow tests
- **load/**: Performance and load tests

## File Naming Conventions

### Terraform Files
- `main.tf`: Primary resource definitions
- `variables.tf`: Input variable declarations
- `outputs.tf`: Output value definitions
- `backend.tf`: Backend configuration
- `terraform.tfvars`: Variable values (environment-specific)
- `versions.tf`: Provider version constraints

### Jenkins Files
- `Jenkinsfile`: Declarative pipeline
- `Jenkinsfile.<env>`: Environment-specific pipeline
- Scripts use `.sh` extension

### Documentation
- Use numbered prefixes for ordered reading (01-, 02-, etc.)
- Use kebab-case for file names
- Use `.md` extension for Markdown files

## Environment Variable Management

### Development
```bash
# .env.dev (gitignored)
AWS_REGION=us-east-1
AWS_ACCOUNT_ID=123456789012
ENVIRONMENT=dev
DOMAIN_NAME=dev.yourportfolio.com
```

### Staging
```bash
# .env.staging (gitignored)
AWS_REGION=us-east-1
AWS_ACCOUNT_ID=123456789012
ENVIRONMENT=staging
DOMAIN_NAME=staging.yourportfolio.com
```

### Production
```bash
# .env.prod (gitignored)
AWS_REGION=us-east-1
AWS_ACCOUNT_ID=123456789012
ENVIRONMENT=prod
DOMAIN_NAME=yourportfolio.com
```

## .gitignore Recommendations

```gitignore
# Terraform
**/.terraform/*
*.tfstate
*.tfstate.*
*.tfvars
crash.log
override.tf
override.tf.json
*_override.tf
*_override.tf.json

# Environment variables
.env
.env.*
!.env.example

# IDE
.vscode/
.idea/
*.swp
*.swo
*~

# OS
.DS_Store
Thumbs.db

# Dependencies
node_modules/
npm-debug.log*

# Build outputs
dist/
build/
*.log

# Secrets
*.pem
*.key
secrets/
credentials/
```

## Best Practices

### 1. **Separation of Concerns**
- Keep infrastructure code separate from application code
- Use modules for reusability
- Environment-specific configurations in separate directories

### 2. **Documentation**
- README in each major directory
- Inline comments for complex logic
- Architecture diagrams in docs/diagrams/

### 3. **Security**
- Never commit secrets or credentials
- Use .gitignore extensively
- Store sensitive data in AWS Secrets Manager
- Reference secrets in Terraform, not hardcode

### 4. **Version Control**
- Meaningful commit messages
- Feature branches for development
- Protected main/production branches
- Tag releases

### 5. **Modularity**
- Small, focused modules
- Clear input/output contracts
- Reusable across environments
- Well-documented module usage

## Quick Reference Commands

```bash
# Initialize Terraform
cd terraform/environments/dev
terraform init

# Plan changes
terraform plan

# Apply changes
terraform apply

# Build Docker image
cd frontend
docker build -t portfolio:latest .

# Run Jenkins locally
cd jenkins/docker
docker-compose up -d

# Run tests
cd tests
npm test

# Deploy to environment
./scripts/deployment/deploy-to-env.sh dev
```

## Next Steps

Refer to:
- `04-TERRAFORM-MODULE-STRUCTURE.md` - Detailed module design
- `05-CICD-FLOW.md` - Pipeline implementation
- `06-IMPLEMENTATION-ROADMAP.md` - Step-by-step guide
