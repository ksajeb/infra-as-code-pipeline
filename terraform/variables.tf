# Project name
variable "project_name" {
  description = "Name of the project"
  type        = string
  default     = "foodie"
}

# AWS Region
variable "aws_region" {
  description = "AWS region where infrastructure will be deployed"
  type        = string
  default     = "ap-south-1"
}

#cidr block
variable "vpc_cidr" {
  description = "CIDR block for the VPC"
  type        = string
  default     = "10.0.0.0/16"
}

# public cidr
variable "public_subnet_cidrs" {
  description = "CIDR blocks for public subnets"
  type        = list(string)
  default     = ["10.0.1.0/24", "10.0.2.0/24"]
}

# private cidr
variable "private_subnet_cidrs" {
  description = "CIDR blocks for private subnets"
  type        = list(string)
  default     = ["10.0.3.0/24", "10.0.4.0/24"]
}


#monitoring
variable "log_retention_days" {
  description = "CloudWatch log retention period"
  type        = number
  default     = 14
}



# ecs task definition related
variable "image_tag" {
  description = "Docker image tag used by ECS"
  type        = string
  default     = "latest"
}

variable "backend_environment" {
  description = "Non-sensitive backend environment variables"
  type        = map(string)
  default     = {}
}

variable "backend_secrets" {
  description = "Backend secrets referenced from AWS"
  type        = map(string)
  default     = {}
}

variable "alarm_email" {
  description = "Email address for CloudWatch alarm notifications"
  type        = string
  default     = ""
}
