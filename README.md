# Foodie: Zero-Touch CI/CD Deployment on AWS ECS Fargate

**A pull request ships to staging. A merge ships to production after one approval. No server logins.**

![AWS](https://img.shields.io/badge/AWS-232F3E?logo=amazonwebservices&logoColor=white)
![Terraform](https://img.shields.io/badge/Terraform-844FBA?logo=terraform&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?logo=githubactions&logoColor=white)
![Amazon ECS](https://img.shields.io/badge/Amazon_ECS-FF9900?logo=amazonecs&logoColor=white)
![Amazon ECR](https://img.shields.io/badge/Amazon_ECR-FF9900?logoColor=white)
![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-5FA04E?logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)

[Repository](https://github.com/ksajeb/infra-as-code-pipeline)

Foodie is a food ordering application (React, Express, MongoDB) used to demonstrate a complete delivery platform: AWS infrastructure defined in Terraform, containers on ECS Fargate, and a GitHub Actions pipeline that authenticates to AWS without stored access keys.

![Foodie architecture: CI/CD pipeline and AWS environments](screenshots/foodie-architecture-diagram.png)

*A high-level overview. In the deployed setup, each environment has its own VPC; users reach the ALB, which routes to the ECS services; and the backend connects to MongoDB Atlas through a NAT Gateway. No custom network ACLs are defined. See [Architecture](#architecture) for the exact layout.*

## Table of contents

1. [Project overview](#project-overview)
2. [Architecture](#architecture)
3. [Technology stack](#technology-stack)
4. [CI/CD pipeline workflow](#cicd-pipeline-workflow)
5. [AWS infrastructure implementation](#aws-infrastructure-implementation)
6. [Terraform implementation](#terraform-implementation)
7. [Application features](#application-features)
8. [Screenshots](#screenshots)
9. [Project directory structure](#project-directory-structure)
10. [Prerequisites](#prerequisites)
11. [Local application setup](#local-application-setup)
12. [AWS deployment guide](#aws-deployment-guide)
13. [Monitoring and troubleshooting](#monitoring-and-troubleshooting)
14. [Rollback strategy](#rollback-strategy)
15. [Cost considerations](#cost-considerations)
16. [Cleanup and resource destruction](#cleanup-and-resource-destruction)
17. [Learning outcomes](#learning-outcomes)
18. [Author and project links](#author-and-project-links)

## Project overview

| Capability | Status |
|---|---|
| Modular Terraform (networking, security, compute, monitoring) | Implemented |
| Separate dev, staging and prod environments | Implemented, one workspace each |
| Frontend and backend on ECS Fargate behind an ALB | Implemented |
| CI/CD to staging and prod, images in ECR | Implemented |
| GitHub OIDC authentication | Implemented |
| Remote Terraform state with locking | Implemented |
| Production approval | Configured in GitHub environment settings |
| Manual rollback | Tested |
| Automatic rollback by ECS circuit breaker | Enabled, **not confirmed** by a test |
| Email alerts | SNS topic exists; no subscription while `alarm_email` is empty |
| HTTPS, automated application tests, Terraform apply in CI | Not implemented |

The dev environment is provisioned with Terraform and is not deployed by the pipeline.

## Architecture

Each environment has its own copy of this stack in `ap-south-1`.

```mermaid
flowchart TB
    user(["User"]) --> igw["Internet Gateway"]
    subgraph vpc["VPC across 2 availability zones"]
        subgraph public["Public subnets"]
            alb["Application Load Balancer<br/>ALB security group"]
            nat["NAT Gateway (one)"]
        end
        subgraph private["Private subnets (ECS security group)"]
            fe["Frontend service<br/>React on Nginx :80"]
            be["Backend service<br/>Express :5000"]
        end
    end
    igw --> alb
    alb -->|"default"| fe
    alb -->|"/api and /api/*"| be
    be --> nat
    nat --> atlas[("MongoDB Atlas")]
    ecr["Amazon ECR"] -.->|"images"| fe
    ecr -.->|"images"| be
    sm["Secrets Manager"] -.->|"MONGO_URI, JWT_SECRET"| be
    fe -.->|"logs"| cw["CloudWatch"]
    be -.->|"logs"| cw
    cw -.->|"alarms"| sns["SNS topic"]
```

Image pulls, log delivery and database traffic leave the private subnets through the NAT Gateway.

The delivery path, from commit to running task:

```mermaid
flowchart LR
    dev(["Developer"]) --> gh["GitHub"] --> ga["GitHub Actions"]
    ga -->|"OIDC token"| sts["AWS STS"] --> role["IAM role"]
    role -->|"push images"| ecr["Amazon ECR"]
    role -->|"update services"| ecs["ECS Fargate"]
    ecr -->|"pull"| ecs
```

<!-- ### Reference architecture (not this project)

The diagram below (credited on the image to Fred Richards) is a general AWS design kept for comparison. **Foodie does not implement it.**

![Reference AWS architecture with EC2, PostgreSQL and EFS](screenshots/reference-aws-architecture.png)

| Reference diagram | Foodie |
|---|---|
| EC2 instances with EBS | ECS Fargate tasks |
| PostgreSQL primary and read replica | MongoDB Atlas, outside the VPC |
| EFS shared storage | None |
| Bastion hosts | None |
| NAT Gateway per availability zone | One per environment | -->

## Technology stack

| Area | Technology | Purpose here |
|---|---|---|
| Cloud infrastructure | AWS VPC, ALB, ECS Fargate, ECR | Network, traffic routing, container runtime, image storage |
| Infrastructure as Code | Terraform, AWS provider 5.x, TFLint | Provisioning and static analysis |
| CI/CD | GitHub Actions | Checks, image builds, deployments |
| Containerization | Docker, Buildx, Docker Compose | Multi-stage images and local containers |
| Frontend | React 18, Vite, Tailwind CSS, React Router, Axios, Nginx | Single-page app and static hosting |
| Backend | Node.js 22, Express 4, Mongoose, JWT, bcryptjs | REST API and authentication |
| Database | MongoDB Atlas | Users, restaurants, menus, orders, coupons |
| Monitoring and security | CloudWatch, SNS, IAM, OIDC, Secrets Manager, Security Groups | Logs, alarms, access control, secrets |
| Version control | Git, GitHub | Source, pull requests, environment approvals |

## CI/CD pipeline workflow

Workflow: `.github/workflows/foodie-ci-cd.yaml`

| Trigger | Target | Approval |
|---|---|---|
| Pull request to `main` | staging | None in the workflow |
| Push to `main` (including merges and direct pushes) | prod | Required reviewers on the `prod` environment |

```mermaid
flowchart TD
    a["Pull request or push to main"] --> b["terraform fmt -check"]
    b --> c["terraform init -backend=false"]
    c --> d["terraform validate"]
    d --> e["TFLint"]
    e --> f["AWS login through OIDC, then ECR login"]
    f --> g["Build and push frontend and backend<br/>tag = commit SHA"]
    g --> h{"Event?"}
    h -->|"pull request"| s["staging"]
    h -->|"push"| p["prod: wait for approval"]
    s --> r["Render new task definition"]
    p --> r
    r --> u["Update ECS service"]
    u --> w["Wait for service stability"]
```

1. **Trigger.** A pull request or push targeting `main` starts the run. `APP_ENV` becomes `staging` or `prod`.
2. **Terraform checks.** Formatting, initialization without the backend, validation and TFLint.
3. **Build and push.** A matrix job logs in through OIDC, builds both images and pushes them to `foodie-<env>-<app>-ecr`.
4. **Deploy.** A matrix job downloads the latest task definition, swaps in the new image, updates the service and waits for stability.
5. **Concurrency.** Runs are queued per event type, so a production run awaiting approval holds back the next push run.

**The pipeline checks Terraform but never applies it.** Infrastructure changes are applied by hand.

## AWS infrastructure implementation

| Component | Implementation |
|---|---|
| VPC and subnets | DNS enabled; 2 public and 2 private subnets in 2 availability zones |
| Gateways and routes | Internet Gateway; one NAT Gateway with an Elastic IP; one public and one private route table |
| Security groups | ALB allows 80 and 443 from anywhere (no 443 listener yet); tasks allow 80 and 5000 from the ALB only |
| Load balancer | HTTP :80; `/api` and `/api/*` go to the backend, everything else to the frontend |
| Target groups | IP targets; backend checks `/api/health`, frontend uses the default `/` |
| ECS cluster | Fargate, Container Insights enabled |
| ECS services | 2 tasks each, scaling from 2 to 6 at 60% CPU; 100% minimum healthy, 200% maximum |
| Task definitions | 256 CPU units and 512 MiB; container health checks; `awslogs` driver |
| ECR | Scan on push; tags are mutable |
| IAM | Execution role (image pull, logs, `foodie/*` secrets) and a task role with no policies |
| GitHub OIDC | Trust limited to this repository's `main`, pull requests, `staging` and `prod` |
| Secrets Manager | `foodie/<env>/MONGO_URI` and `foodie/<env>/JWT_SECRET`, injected at task start |
| CloudWatch | Log group `/ecs/foodie-<env>`; CPU and memory alarms at 80% per service |
| SNS | Topic `foodie-<env>-alerts` |

### Environment isolation

| Workspace | VPC CIDR | Log retention |
|---|---|---|
| `dev` | `10.10.0.0/16` | 7 days |
| `staging` | `10.20.0.0/16` | 14 days |
| `prod` | `10.30.0.0/16` | 30 days |

Networks, clusters, repositories, load balancers, roles, secrets and state files are separate. All environments share one AWS account and one GitHub deployment role. Database separation depends on the database name in each `MONGO_URI`.

## Terraform implementation

| Path | Responsibility |
|---|---|
| `terraform/bootstrap/` | Versioned, encrypted, private S3 state bucket and DynamoDB lock table, both with `prevent_destroy` |
| `terraform/modules/networking` | VPC, subnets, gateways, routes |
| `terraform/modules/security` | Security groups and ECS IAM roles |
| `terraform/modules/compute` | ECR, ECS, ALB, auto scaling |
| `terraform/modules/monitoring` | Log group, alarms, SNS |
| `terraform/environments/` | One `.tfvars` file per environment |

State is stored in S3 under `env:/<workspace>/foodie/terraform.tfstate`, locked with both an S3 lock file (`use_lockfile`) and DynamoDB. The DynamoDB option is deprecated, so Terraform prints a warning.

```bash
cd terraform
terraform init
terraform workspace select -or-create staging
terraform plan    -var-file=environments/staging.tfvars
terraform apply   -var-file=environments/staging.tfvars
terraform destroy -var-file=environments/staging.tfvars   # deletes the environment
```

Services ignore later changes to `desired_count` and `task_definition`, so Terraform does not undo pipeline deployments or auto scaling.

## Application features

| Area | Features found in the code |
|---|---|
| Accounts | Register, log in (JWT, 7 days), profile editing, saved addresses |
| Discovery | Search by restaurant, cuisine, area or dish; cuisine, veg, rating and delivery time filters; sorting |
| Cart | Single-restaurant cart kept in the browser |
| Checkout | Coupons, delivery fee, 5% GST, cash on delivery or **simulated** online payment |
| Orders | History, status tracker polled every 8 seconds, cancellation while still "placed" |
| Admin | Dashboard statistics, order status updates, restaurant and menu management |

Order prices are recalculated on the server from database values.

## Screenshots

### Application

<table>
<tr>
<td width="50%" valign="top">

**Home page**

![Home page](screenshots/App-Homepage.png)

Search, cuisine categories and filters, served through the dev load balancer.

</td>
<td width="50%" valign="top">

**Sign up**

![Sign up](screenshots/app-signup-page.png)

Name, email, optional phone and password.

</td>
</tr>
<tr>
<td width="50%" valign="top">

**Log in**

![Log in](screenshots/app-login-page.png)

Captured from an earlier build: the demo account buttons shown here were later removed.

</td>
<td width="50%" valign="top">

**Successful login**

![Successful login](screenshots/app-login-successful.png)

Welcome notification and signed-in navigation.

</td>
</tr>
<tr>
<td width="50%" valign="top">

**Profile**

![Profile](screenshots/app-profile-page.png)

Editable profile and saved delivery addresses.

</td>
<td width="50%" valign="top">

**Account menu**

![Account menu](screenshots/app-profile-list.png)

Profile, orders and log out.

</td>
</tr>
<tr>
<td width="50%" valign="top">

**Order history**

![Order history](screenshots/order-page.png)

A placed order with its status and total.

</td>
<td width="50%" valign="top">

**Duplicate account**

![Duplicate account](screenshots/app-account-already-exists-error.png)

The API rejects an email address that is already registered.

</td>
</tr>
</table>

### AWS networking

<table>
<tr>
<td width="50%" valign="top">

**VPCs**

![VPCs](screenshots/all-env-vpc.png)

One VPC per environment, each with its own CIDR block.

</td>
<td width="50%" valign="top">

**Subnets**

![Subnets](screenshots/all-env-subnets.png)

Two public and two private subnets per environment.

</td>
</tr>
<tr>
<td width="50%" valign="top">

**Route tables**

![Route tables](screenshots/all-env-route-table.png)

A public and a private route table per environment.

</td>
<td width="50%" valign="top">

**Internet gateways**

![Internet gateways](screenshots/all-env-internet-gtw.png)

Attached to each project VPC, alongside the default one.

</td>
</tr>
<tr>
<td width="50%" valign="top">

**NAT gateways**

![NAT gateways](screenshots/all-env-nat-gtw.png)

One per environment.

</td>
<td width="50%" valign="top">

**NAT gateway check**

![NAT gateway check](screenshots/nat-gateway.png)

End of the dev apply, then an AWS CLI query showing the NAT public IP.

</td>
</tr>
</table>

### ECS and containers

<table>
<tr>
<td width="50%" valign="top">

**ECS clusters**

![ECS clusters](screenshots/all-environment-ecs.png)

Taken just after provisioning: dev tasks are running, staging and prod tasks are still pending.

</td>
<td width="50%" valign="top">

**Dev backend service**

![Dev backend service](screenshots/ecs-backend-dev.png)

Service health and load balancer targets for the API.

</td>
</tr>
<tr>
<td width="50%" valign="top">

**Dev frontend service**

![Dev frontend service](screenshots/ecs-frontend-dev.png)

Service health and load balancer targets for the web tier.

</td>
<td width="50%" valign="top">

**ECR repositories**

![ECR repositories](screenshots/all-environment-ecr.png)

A frontend and backend repository for each environment (the unrelated `sample-app` is not part of this project).

</td>
</tr>
<tr>
<td width="50%" valign="top">

**Load balancers**

![Load balancers](screenshots/all-alb.png)

One internet-facing ALB per environment.

</td>
<td width="50%" valign="top">

**Target groups**

![Target groups](screenshots/all-target-grp.png)

Ports 80 and 5000 for each environment.

</td>
</tr>
</table>

### Terraform deployment

<table>
<tr>
<td width="50%" valign="top">

**Workspaces**

![Workspaces](screenshots/workspace-list.png)

The dev, staging and prod workspaces. The warning is about deprecated DynamoDB locking.

</td>
<td width="50%" valign="top">

**Dev apply**

![Dev apply](screenshots/teeraform-dev-apply-output.png)

42 resources added.

</td>
</tr>
<tr>
<td width="50%" valign="top">

**Staging apply**

![Staging apply](screenshots/terraform-apply-staging-success.png)

42 resources added.

</td>
<td width="50%" valign="top">

**Production apply**

![Production apply](screenshots/terraform-apply-prod-success.png)

42 resources added.

</td>
</tr>
</table>

### GitHub Actions

<table>
<tr>
<td width="50%" valign="top">

**Pipeline run**

![Pipeline run](screenshots/github-action-flow.png)

Checks, then matrix builds, then matrix deployments.

</td>
<td width="50%" valign="top">

**Run history**

![Run history](screenshots/github-actions-success.png)

Successful runs, plus earlier failures from development.

</td>
</tr>
<tr>
<td width="50%" valign="top">

**Production approval**

![Production approval](screenshots/merge-approval.png)

The deploy jobs wait for a reviewer.

</td>
<td width="50%" valign="top">

**Approved deployment**

![Approved deployment](screenshots/prod-approved.png)

The deployment starting after approval.

</td>
</tr>
</table>

### Monitoring

**CloudWatch alarms**

![CloudWatch alarms](screenshots/cloudwatch-log.png)

The alarm list, including CPU and memory alarms and the alarms created by auto scaling. Despite the filename, this is not a log view.

## Project directory structure

```text
.
├── .github/workflows/foodie-ci-cd.yaml
├── aws/
│   ├── github-deploy-policy.json
│   └── github-oidc-trust-policy.json
├── client/                  React app, Dockerfile, nginx.conf
│   └── src/                 api, components, context, pages, utils
├── server/                  Express API, Dockerfile, seed.js, .env.example
│   ├── config/  controllers/  middleware/  models/  routes/  utils/
│   └── public/images/
├── terraform/
│   ├── backend-config/      dev.hcl, staging.hcl, prod.hcl (empty)
│   ├── bootstrap/
│   ├── environments/        dev.tfvars, staging.tfvars, prod.tfvars
│   ├── modules/             networking, security, compute, monitoring
│   ├── scripts/             secret creation scripts
│   └── backend.tf, main.tf, outputs.tf, provider.tf, variables.tf
├── screenshots/
└── docker-compose.yaml
```

## Prerequisites

- AWS account with permission to manage VPC, ECS, ECR, ELB, IAM, S3, DynamoDB, Secrets Manager, CloudWatch, SNS and auto scaling
- AWS CLI v2, configured
- Terraform 1.10 or later
- Docker with Compose
- Node.js 22 and npm
- Git, and a GitHub repository with Actions enabled
- MongoDB Atlas cluster (or a local MongoDB for development)
- `openssl` and `jq`

## Local application setup

```bash
git clone https://github.com/ksajeb/infra-as-code-pipeline.git
cd infra-as-code-pipeline
cp server/.env.example server/.env
```

Edit `server/.env` and set `MONGO_URI` and a long random `JWT_SECRET`. Never commit this file.

**Terminal 1: API on port 5000**

```bash
cd server
npm ci
npm run seed    # WARNING: deletes all app data in the target database first
npm run dev
```

**Terminal 2: web app on <http://localhost:5173>**

```bash
cd client
npm ci
npm run dev
```

The seed script creates a demo customer and an admin; see `server/seed.js`. Those passwords are public, so use them only on a private local database.

### Docker Compose

```bash
docker compose up --build
```

The web container is on port 8080 and the API on port 5000. Compose does not start MongoDB, so `MONGO_URI` must be reachable from inside the container (for example Atlas; `127.0.0.1` will not work).

> **Known limitation:** `client/nginx.conf` does not proxy `/api`, and Compose has no load balancer to route it. The UI on port 8080 therefore cannot reach the API. Use the two-terminal setup to test the full application.

## AWS deployment guide

To use your own account or fork, first replace the account ID, repository IDs, bucket name and secret ARNs in `aws/`, `terraform/backend.tf` and `terraform/environments/`.

### 1. Check AWS access

```bash
aws sts get-caller-identity
```

### 2. Bootstrap the state backend (once)

```bash
cd terraform/bootstrap
terraform init
terraform apply -var="state_bucket_name=<unique-bucket-name>"
cd ../..
```

The bootstrap's own state is stored locally; keep it safe. Put the bucket name in `terraform/backend.tf`.

### 3. Create the OIDC provider (once per account)

```bash
aws iam create-open-id-connect-provider \
  --url https://token.actions.githubusercontent.com \
  --client-id-list sts.amazonaws.com
```

### 4. Create the deployment role

```bash
aws iam create-role --role-name foodie-github-actions-role \
  --assume-role-policy-document file://aws/github-oidc-trust-policy.json

aws iam create-policy --policy-name foodie-github-actions-deploy-policy \
  --policy-document file://aws/github-deploy-policy.json

aws iam attach-role-policy --role-name foodie-github-actions-role \
  --policy-arn arn:aws:iam::<ACCOUNT_ID>:policy/foodie-github-actions-deploy-policy
```

The trust policy uses ID-based subjects. Find your IDs with:

```bash
curl -s https://api.github.com/repos/<owner>/<repo> | jq '{repo_id: .id, owner_id: .owner.id}'
```

### 5. Configure GitHub

- Repository variables: `AWS_REGION`, `AWS_ROLE_ARN`
- Environments: `staging` and `prod`; add required reviewers to `prod` and restrict it to `main`

### 6. Create secrets

```bash
bash terraform/scripts/create-dev-secrets.sh
bash terraform/scripts/create-staging-secrets.sh
bash terraform/scripts/create-prod-secrets.sh
```

Each script prompts for the Atlas URI and generates a JWT secret. Use a different database name per environment. Copy the returned ARNs into the matching `.tfvars` file.

### 7. Create workspaces and deploy infrastructure

```bash
cd terraform
terraform init
for ENV in dev staging prod; do
  terraform workspace select -or-create "$ENV"
  terraform apply -var-file="environments/$ENV.tfvars"   # review each plan
done
```

### 8. Allow the NAT IP in Atlas

```bash
ENV=staging
aws ec2 describe-addresses --region ap-south-1 \
  --filters Name=tag:Name,Values=foodie-$ENV-nat-eip \
  --query 'Addresses[0].PublicIp' --output text
```

Add the result with `/32` under Atlas **Network Access**, for each environment.

### 9. First application deployment

Open a pull request to deploy staging, then merge and approve to deploy prod. Until then, tasks cannot start because the new repositories have no images.

### 10. Verify the load balancer and deployment

```bash
terraform workspace select staging
ALB=$(terraform output -raw alb_dns_name)
curl -i "http://$ALB/api/health"    # 200 {"ok":true}
curl -I "http://$ALB/"              # 200

aws ecs wait services-stable --region ap-south-1 --cluster foodie-staging-cluster \
  --services foodie-staging-frontend-service foodie-staging-backend-service
```

The restaurant list is empty until data is added. Do not run the seed script against a public environment with its published admin password: change it in your local copy of `seed.js` first.

## Monitoring and troubleshooting

```bash
export ENV=staging AWS_REGION=ap-south-1
```

**Service status and recent events**

```bash
aws ecs describe-services --cluster foodie-$ENV-cluster \
  --services foodie-$ENV-backend-service \
  --query 'services[0].[deployments[].[taskDefinition,rolloutState,runningCount,failedTasks],events[:8].message]'
```

**Running and stopped tasks**

```bash
aws ecs list-tasks --cluster foodie-$ENV-cluster --desired-status RUNNING
aws ecs list-tasks --cluster foodie-$ENV-cluster --desired-status STOPPED
aws ecs describe-tasks --cluster foodie-$ENV-cluster --tasks <TASK_ARN> \
  --query 'tasks[].[stoppedReason,containers[].[name,exitCode,reason]]'
```

**Task definition revisions**

```bash
aws ecs list-task-definitions --family-prefix foodie-$ENV-backend --sort DESC --max-items 5
```

**Logs**

```bash
aws logs tail /ecs/foodie-$ENV --log-stream-name-prefix backend --since 30m
```

**Target health**

```bash
TG=$(aws elbv2 describe-target-groups --names foodie-$ENV-backend-tg \
  --query 'TargetGroups[0].TargetGroupArn' --output text)
aws elbv2 describe-target-health --target-group-arn "$TG"
```

**Pipeline runs** (GitHub CLI, or the Actions tab)

```bash
gh run list --workflow foodie-ci-cd.yaml
gh run view <RUN_ID> --log-failed
```

**Terraform**

```bash
cd terraform
terraform workspace show
terraform workspace list
terraform state list
```

### Common failures

| Symptom | Likely cause | Fix |
|---|---|---|
| `503` from the ALB | No healthy tasks | Check events and logs; expected before the first deployment |
| `MongoDB connection failed` | NAT IP not allowed, or wrong URI | Fix it, then `aws ecs update-service ... --force-new-deployment` |
| `sts:AssumeRoleWithWebIdentity` denied | Trust policy subject mismatch | Compare the role with `aws/github-oidc-trust-policy.json` |
| `ecr:` or `iam:PassRole` denied | Policy ARNs differ from resource names | Correct the ARNs and publish a new policy version |
| Unable to describe task definition | Infrastructure not applied | Apply that workspace |
| Deploy job runs for a long time | New tasks never become healthy | Check logs; the stability wait can take about 30 minutes |
| Production run is queued | Earlier run is awaiting approval | Approve or cancel the earlier run |
| `Backend initialization required` | Backend settings changed | `terraform init -reconfigure` |
| State lock error | Another or interrupted run | Confirm nothing is running, then `terraform force-unlock <LOCK_ID>` |

## Rollback strategy

**Circuit breaker (configured).** Both services set `enable = true` and `rollback = true`. If new tasks repeatedly fail, ECS is meant to return to the last completed deployment.

**Manual rollback (tested).**

```bash
aws ecs list-task-definitions --family-prefix foodie-$ENV-backend --sort DESC --max-items 5

aws ecs update-service --cluster foodie-$ENV-cluster \
  --service foodie-$ENV-backend-service \
  --task-definition foodie-$ENV-backend:<REVISION>

aws ecs wait services-stable --cluster foodie-$ENV-cluster \
  --services foodie-$ENV-backend-service
```

Pick a revision whose image tag is a commit SHA; revisions created by Terraform point to `latest`, which the pipeline never pushes. Use `frontend` in place of `backend` for the web tier. Afterwards, revert the bad commit through a pull request.

| Test (as recorded by the project author) | Result |
|---|---|
| Broken backend deployed: previous tasks keep serving | Passed |
| Manual rollback | Passed |
| Automatic rollback by the circuit breaker | **Not confirmed** within the test window |

## Cost considerations

Estimates from on-demand Mumbai list prices, 730 hours a month, before tax. They are not billing data; check current rates in the [AWS Pricing Calculator](https://calculator.aws/).

| Item, one environment | Assumption | USD per month |
|---|---|---|
| ECS Fargate | 4 tasks: 1 vCPU x $0.04256 and 2 GB x $0.004655 per hour | 37.87 |
| NAT Gateway | $0.056 per hour | 40.88 |
| Application Load Balancer | $0.0239 per hour | 17.45 |
| Public IPv4 | 3 addresses x $0.005 per hour | 10.95 |
| Secrets Manager and CloudWatch alarms | 2 secrets, about 8 alarms | about 2 |
| ALB capacity, logs, Container Insights, ECR, data | Low traffic | about 6 |
| **Total** | | **about 115** |

Three always-on environments cost about USD 345 a month. Both services of one environment at 6 tasks add about USD 76. **Destroy environments you are not using.**

## Cleanup and resource destruction

> **Warning:** these commands permanently delete images, logs and infrastructure. Check the environment name twice.

```bash
ENV=staging                     # choose the environment
for APP in frontend backend; do
  aws ecr delete-repository --region ap-south-1 \
    --repository-name foodie-$ENV-$APP-ecr --force
done

cd terraform
terraform workspace select $ENV
terraform destroy -var-file="environments/$ENV.tfvars"
```

Secrets are not managed by Terraform. Delete them when no longer needed (7-day recovery window):

```bash
for NAME in MONGO_URI JWT_SECRET; do
  aws secretsmanager delete-secret --region ap-south-1 \
    --secret-id foodie/$ENV/$NAME --recovery-window-in-days 7
done
```

Keep the state bucket and lock table until **every** environment is destroyed. A recreated environment gets a new ALB address and NAT IP, and recreated secrets get new ARNs.

## Learning outcomes

- Infrastructure as Code with reusable Terraform modules, workspaces and remote state
- AWS networking: public and private subnets, routing, NAT and security groups
- Multi-stage Docker builds, Amazon ECR and ECS Fargate
- CI/CD with GitHub Actions, environment approvals and SHA-tagged images
- Keyless AWS authentication with IAM and OIDC
- Load balancing, health checks, auto scaling and CloudWatch monitoring
- Rolling deployments, rollback, troubleshooting and resource lifecycle management

### Known limitations and next steps

- Add an ACM certificate and an HTTPS listener.
- Add application tests to the pipeline.
- Use a separate deployment role per environment; pull request runs currently share the role that can update prod.
- Promote the tested staging image to prod instead of rebuilding it.
- Make ECR tags immutable.
- Add a NAT Gateway per availability zone if availability justifies the cost.

## Author and project links

**Sajeb Khan**

- GitHub: <https://github.com/ksajeb>
- LinkedIn: <https://www.linkedin.com/in/sajebkhan/>
- Repository: <https://github.com/ksajeb/infra-as-code-pipeline>

The goal of this project is a delivery process that is repeatable, reviewable and honest about what has been proven.
