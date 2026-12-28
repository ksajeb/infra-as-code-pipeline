project_name = "foodie"
aws_region   = "ap-south-1"

vpc_cidr = "10.20.0.0/16"

public_subnet_cidrs = [
  "10.20.1.0/24",
  "10.20.2.0/24"
]

private_subnet_cidrs = [
  "10.20.3.0/24",
  "10.20.4.0/24"
]

log_retention_days = 14
image_tag          = "latest"

backend_environment = {}
backend_secrets = {
  MONGO_URI  = "arn:aws:secretsmanager:ap-south-1:287785301111:secret:foodie/staging/MONGO_URI-ewDCuc"
  JWT_SECRET = "arn:aws:secretsmanager:ap-south-1:287785301111:secret:foodie/staging/JWT_SECRET-T3367q"
}

alarm_email = ""
