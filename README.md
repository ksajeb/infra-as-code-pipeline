# Foodie: Zero-Touch Deployments on AWS ECS

A MERN food ordering app (React, Express, MongoDB) deployed to AWS ECS Fargate with Terraform and GitHub Actions.

- A pull request to `main` deploys to **staging**.
- A merge to `main` deploys to **production**, after manual approval.
- Nobody logs in to a server to release code.

## Contents
1. [Architecture](#architecture)
2. [Pipeline flow](#pipeline-flow)
3. [Repository layout](#repository-layout)
4. [Run locally](#run-locally)
5. [AWS setup](#aws-setup)
6. [Runbook](#runbook)
7. [Monthly cost estimate](#monthly-cost-estimate)
8. [Clean up](#clean-up)
9. [Known limitations](#known-limitations)

## Architecture

Each environment (`dev`, `staging`, `prod`) is a separate Terraform workspace with its own copy of this stack.

```mermaid
flowchart TB
    user([User]) -->|HTTP :80| alb[Application Load Balancer]
    subgraph vpc[VPC across 2 availability zones]
        subgraph public[Public subnets]
            alb
            nat[NAT Gateway]
        end
        subgraph private[Private subnets]
            fe[Frontend service<br/>React on Nginx :80]
            be[Backend service<br/>Express :5000]
        end
    end
    alb -->|/| fe
    alb -->|/api, /api/*| be
    be --> nat
    nat --> atlas[(MongoDB Atlas)]
    ecr[(Amazon ECR)] -.images.-> fe
    ecr -.images.-> be
    sm[Secrets Manager] -.MONGO_URI, JWT_SECRET.-> be
    fe -.logs.-> cw[CloudWatch logs and alarms]
    be -.logs.-> cw
    cw -.alerts.-> sns[SNS topic]
```

| Area | Choice |
|---|---|
| Region | `ap-south-1` (Mumbai) |
| Tasks | 0.25 vCPU, 0.5 GB each |
| Scaling | 2 to 6 tasks per service, target 60% CPU |
| Health checks | Container checks, plus `/api/health` on the backend target group |
| Logs | `/ecs/foodie-<env>`; kept 7 days (dev), 14 (staging), 30 (prod) |
| VPC CIDR | `10.10.0.0/16` dev, `10.20.0.0/16` staging, `10.30.0.0/16` prod |
| Terraform state | S3, locked with S3 lock file and DynamoDB |
| AWS login from GitHub | OIDC, with no stored access keys |

## Pipeline flow

```mermaid
flowchart LR
    pr[Pull request to main] --> c1[fmt, validate, TFLint] --> b1[Build and push images] --> s[Deploy staging]
    merge[Merge to main] --> c2[fmt, validate, TFLint] --> b2[Build and push images] --> a{Manual approval} --> p[Deploy prod]
    s --> h{Healthy?}
    p --> h
    h -->|yes| done([Done])
    h -->|no| rb[ECS circuit breaker<br/>rolls back]
```

Workflow file: `.github/workflows/foodie-ci-cd.yaml`

- Images are tagged with the Git commit SHA.
- The deploy job copies the current task definition, swaps in the new image and waits for the service to be stable.
- Terraform is **checked** by the pipeline but **applied by hand**.
- The pipeline does not deploy `dev`.

## Repository layout

```
client/                React frontend and Dockerfile
server/                Express API, seed script and Dockerfile
terraform/
  bootstrap/           State bucket and lock table (run once)
  environments/        dev, staging and prod variables
  modules/             networking, security, compute, monitoring
  scripts/             Secret creation scripts
aws/                   IAM trust and permission policies
.github/workflows/     CI/CD pipeline
```

## Run locally

Needs Node.js 22 and MongoDB.

```bash
# terminal 1: API on :5000
cd server && cp .env.example .env && npm install && npm run seed && npm run dev

# terminal 2: web app on :5173
cd client && npm install && npm run dev
```

Demo accounts created by the seed script, for local use:

| Role | Email | Password |
|---|---|---|
| Customer | demo@foodie.com | Demo@123 |
| Admin | admin@foodie.com | Admin@123 |

## AWS setup

You need AWS CLI, Terraform 1.10 or later, `jq` and a MongoDB Atlas cluster. If you use another AWS account or repository, replace the account ID, repository IDs and bucket name in `aws/`, `terraform/backend.tf` and `terraform/environments/`.

### 1. State storage (once)

```bash
cd terraform/bootstrap
terraform init
terraform apply -var="state_bucket_name=<unique-bucket-name>"
```

### 2. GitHub OIDC and IAM role (once)

```bash
cd ../../aws

aws iam create-open-id-connect-provider \
  --url https://token.actions.githubusercontent.com \
  --client-id-list sts.amazonaws.com

aws iam create-role --role-name foodie-github-actions-role \
  --assume-role-policy-document file://github-oidc-trust-policy.json

aws iam create-policy --policy-name foodie-github-actions-deploy-policy \
  --policy-document file://github-deploy-policy.json

aws iam attach-role-policy --role-name foodie-github-actions-role \
  --policy-arn arn:aws:iam::<ACCOUNT_ID>:policy/foodie-github-actions-deploy-policy
```

The trust policy uses GitHub's ID-based subject (`repo:OWNER@ID/REPO@ID:...`). Get your IDs with:

```bash
curl -s https://api.github.com/repos/<owner>/<repo> | jq '{repo_id: .id, owner_id: .owner.id}'
```

### 3. GitHub settings

- **Variables** (Settings → Secrets and variables → Actions): `AWS_REGION`, `AWS_ROLE_ARN`.
- **Environments**: create `staging` and `prod`. On `prod`, add required reviewers and allow only `main`.

### 4. Secrets

Create `MONGO_URI` and `JWT_SECRET` for each environment, named `foodie/<env>/<NAME>`:

```bash
cd ../terraform
bash scripts/create-dev-secrets.sh
bash scripts/create-staging-secrets.sh
bash scripts/create-prod-secrets.sh
```

Copy the ARNs into `environments/<env>.tfvars`. Put a different database name in each URI, for example `...mongodb.net/foodie_prod`.

### 5. Infrastructure

Repeat for `dev`, `staging` and `prod`:

```bash
terraform init
ENV=staging
terraform workspace select -or-create $ENV
terraform plan  -var-file="environments/$ENV.tfvars"
terraform apply -var-file="environments/$ENV.tfvars"
```

### 6. Allow the NAT IP in Atlas

```bash
aws ec2 describe-addresses --region ap-south-1 \
  --filters Name=tag:Name,Values=foodie-$ENV-nat-eip \
  --query 'Addresses[0].PublicIp' --output text
```

Add the address with `/32` under Atlas **Network Access**.

### 7. First deployment

Open a pull request (staging), then merge it and approve (prod). Tasks fail until the first pipeline deployment, because a new ECR repository has no images.

### 8. Verify

```bash
terraform output alb_dns_name
curl -i http://<alb_dns_name>/api/health    # expect 200 {"ok":true}
```

## Runbook

Set these first:

```bash
export ENV=staging AWS_REGION=ap-south-1
```

**Status of a service**

```bash
aws ecs describe-services --cluster foodie-$ENV-cluster \
  --services foodie-$ENV-backend-service \
  --query 'services[0].[deployments[].[taskDefinition,rolloutState,runningCount,failedTasks], events[:8].message]'
```

**Backend logs**

```bash
aws logs tail /ecs/foodie-$ENV --log-stream-name-prefix backend --since 30m
```

### Manual rollback

1. Find the last good revision:
   ```bash
   aws ecs list-task-definitions --family-prefix foodie-$ENV-backend --sort DESC --max-items 5
   ```
2. Deploy it:
   ```bash
   aws ecs update-service --cluster foodie-$ENV-cluster \
     --service foodie-$ENV-backend-service \
     --task-definition foodie-$ENV-backend:<REVISION>
   ```
3. Confirm `/api/health` returns 200.
4. Revert the bad commit through a pull request.

For the frontend, replace `backend` with `frontend`.

### Common failures

| Symptom | Likely cause | Fix |
|---|---|---|
| `503` from the load balancer | No healthy tasks | Check service status and logs. It is normal before the first deployment. |
| `MongoDB connection failed` | NAT IP not allowed, or wrong URI | Add the IP in Atlas, then run `update-service --force-new-deployment`. |
| `Not authorized to perform sts:AssumeRoleWithWebIdentity` | Trust policy `sub` does not match | Compare it with `aws/github-oidc-trust-policy.json` and update the role. |
| `not authorized to perform: ecr:...` or `iam:PassRole` | Names in the permission policy differ from real resources | Fix the ARNs and publish a new policy version. |
| `Unable to describe task definition` | Infrastructure not applied | Run `terraform apply` for that workspace. |
| `Backend initialization required` | `backend.tf` changed | `terraform init -reconfigure` (state location unchanged). |
| Deploy job keeps spinning | New tasks never become healthy | Check logs, roll back manually, then cancel the run. |
| State is locked | Another run, or an interrupted one | Make sure nothing is running, then `terraform force-unlock <LOCK_ID>`. |
| High CPU or memory alarm | Load or a leak | Check the service metrics and logs. Scaling is limited to 6 tasks. |

### Rollback test results

| Test | Result |
|---|---|
| Broken backend pushed: old version keeps serving | Passed (`200 OK` during the failure) |
| Manual rollback | Passed |
| Automatic rollback by the circuit breaker | Enabled, but **not confirmed** within the test window |

## Monthly cost estimate

On-demand list prices for Mumbai, 730 hours a month, before tax. These are estimates; check the [AWS Pricing Calculator](https://calculator.aws/) before relying on them.

| Item (one environment) | Calculation | USD / month |
|---|---|---|
| Fargate, 4 tasks | 1 vCPU x $0.04256 + 2 GB x $0.004655 per hour | 37.87 |
| NAT Gateway | $0.056 per hour | 40.88 |
| Load balancer | $0.0239 per hour | 17.45 |
| Public IPv4, 3 addresses | $0.005 per hour each | 10.95 |
| Secrets and alarms | 2 secrets, 4 alarms | about 1 |
| Load balancer usage, logs, Container Insights, ECR, data | Low-traffic assumption | about 6 |
| **Total** | | **about 114** |

| Scenario | USD / month |
|---|---|
| One environment | about 114 |
| All three, always on | about 342 (about 11 a day) |
| Extra if both services of one environment stay at 6 tasks | about 76 |

To save money: destroy environments you are not using, especially `staging` and `dev`.

## Clean up

This permanently deletes the environment and its images. Check the workspace before confirming.

```bash
ENV=staging
for APP in frontend backend; do
  aws ecr delete-repository --region ap-south-1 \
    --repository-name foodie-$ENV-$APP-ecr --force
done

cd terraform
terraform workspace select $ENV
terraform destroy -var-file="environments/$ENV.tfvars"
```

Secrets are not managed by Terraform, so delete them separately if no longer needed. Keep the state bucket and lock table while any environment exists. A recreated environment has a new load balancer address and NAT IP, so update Atlas.

## Known limitations

- HTTP only; no TLS certificate or HTTPS listener.
- No automated application tests.
- One IAM role serves all environments, so pull request runs could affect prod.
- Prod rebuilds images instead of promoting the ones tested in staging.
- Database separation depends on the database name in each `MONGO_URI`; verify it in the backend logs.
- One NAT Gateway per environment is a single point of failure.
- `dynamodb_table` locking is deprecated by Terraform; it is kept to meet the project requirement.
- Automatic rollback within 5 minutes is not yet proven.
