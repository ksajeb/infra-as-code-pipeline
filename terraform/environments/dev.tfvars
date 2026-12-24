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

backend_environment = {}
backend_secrets     = {}

alarm_email = ""
