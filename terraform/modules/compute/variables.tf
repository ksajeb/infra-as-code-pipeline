variable "project_name" {
  description = "Project name including environment"
  type        = string
}

variable "vpc_id" {
  description = "VPC ID for the application load balancer"
  type        = string
}

variable "public_subnet_ids" {
  description = "Public subnet IDs for the application load balancer"
  type        = list(string)
}

variable "alb_security_group_id" {
  description = "Security group ID for the application load balancer"
  type        = string
}

# this part for the ecs task definition
# AWS region
variable "aws_region" {
  description = "AWS region"
  type        = string
}

# ECS execution IAM role
variable "ecs_execution_role_arn" {
  description = "ECS task execution role ARN"
  type        = string
}

# ECS task IAM role
variable "ecs_task_role_arn" {
  description = "ECS task role ARN"
  type        = string
}

# CloudWatch log group
variable "log_group_name" {
  description = "CloudWatch log group for ECS containers"
  type        = string
}

# Docker image tag
variable "image_tag" {
  description = "Docker image tag deployed to ECS"
  type        = string
  default     = "latest"
}

# Frontend CPU and memory
variable "frontend_cpu" {
  description = "Frontend task CPU units"
  type        = number
  default     = 256
}

variable "frontend_memory" {
  description = "Frontend task memory in MiB"
  type        = number
  default     = 512
}

# Backend CPU and memory
variable "backend_cpu" {
  description = "Backend task CPU units"
  type        = number
  default     = 256
}

variable "backend_memory" {
  description = "Backend task memory in MiB"
  type        = number
  default     = 512
}

# Backend environment variables
variable "backend_environment" {
  description = "Non-sensitive backend environment variables"
  type        = map(string)
  default     = {}
}

# Backend secrets from AWS Secrets Manager or SSM
variable "backend_secrets" {
  description = "Sensitive backend values referenced from AWS"
  type        = map(string)
  default     = {}
}

variable "private_subnet_ids" {
  description = "Private subnet IDs for ECS tasks"
  type        = list(string)
}

variable "ecs_security_group_id" {
  description = "Security group ID for ECS tasks"
  type        = string
}

variable "frontend_desired_count" {
  description = "Desired number of frontend ECS tasks"
  type        = number
  default     = 2
}

variable "backend_desired_count" {
  description = "Desired number of backend ECS tasks"
  type        = number
  default     = 2
}

# auto scaling related
variable "minimum_task_count" {
  description = "Minimum number of ECS tasks"
  type        = number
  default     = 2
}

variable "maximum_task_count" {
  description = "Maximum number of ECS tasks"
  type        = number
  default     = 6
}

variable "cpu_target_value" {
  description = "Target average CPU utilization percentage"
  type        = number
  default     = 60
}
