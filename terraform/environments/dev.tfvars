project_name = "foodie"
aws_region   = "ap-south-1"

vpc_cidr = "10.10.0.0/16"

public_subnet_cidrs = [
  "10.10.1.0/24",
  "10.10.2.0/24"
]

private_subnet_cidrs = [
  "10.10.3.0/24",
  "10.10.4.0/24"
]

log_retention_days = 7
image_tag          = "latest"

backend_environment = {
  PORT = "5000"
}
backend_secrets = {
  MONGO_URI  = "arn:aws:secretsmanager:ap-south-1:287785301111:secret:foodie/dev/MONGO_URI-qgISAQ"
  JWT_SECRET = "arn:aws:secretsmanager:ap-south-1:287785301111:secret:foodie/dev/JWT_SECRET-hyhc8V"
}

alarm_email = ""
