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
backend_secrets     = {}

alarm_email = ""
