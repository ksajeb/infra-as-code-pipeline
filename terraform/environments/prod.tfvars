project_name = "foodie"
aws_region   = "ap-south-1"

vpc_cidr = "10.30.0.0/16"

public_subnet_cidrs = [
  "10.30.1.0/24",
  "10.30.2.0/24"
]

private_subnet_cidrs = [
  "10.30.3.0/24",
  "10.30.4.0/24"
]

log_retention_days = 30
image_tag          = "latest"

backend_environment = {}
backend_secrets = {
  MONGO_URI  = "arn:aws:secretsmanager:ap-south-1:287785301111:secret:foodie/prod/MONGO_URI-Gt30kC"
  JWT_SECRET = "arn:aws:secretsmanager:ap-south-1:287785301111:secret:foodie/prod/JWT_SECRET-65pYgq"
}

alarm_email = ""
