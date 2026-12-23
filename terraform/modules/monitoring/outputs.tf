output "log_group_name" {
  description = "CloudWatch log group name"
  value       = aws_cloudwatch_log_group.foodie-cw-log-grp.name
}

output "log_group_arn" {
  description = "CloudWatch log group ARN"
  value       = aws_cloudwatch_log_group.foodie-cw-log-grp.arn
}

variable "frontend_target_group_arn_suffix" {
  description = "Frontend target group ARN suffix"
  type        = string
}

variable "backend_target_group_arn_suffix" {
  description = "Backend target group ARN suffix"
  type        = string
}

variable "alarm_email" {
  description = "Email address for CloudWatch alarm notifications"
  type        = string
  default     = "sajebk007@gmail.com"
}
