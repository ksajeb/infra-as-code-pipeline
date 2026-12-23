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
