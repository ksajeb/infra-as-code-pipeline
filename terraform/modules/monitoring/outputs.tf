output "log_group_name" {
  description = "CloudWatch log group name"
  value       = aws_cloudwatch_log_group.foodie-cw-log-grp.name
}

output "log_group_arn" {
  description = "CloudWatch log group ARN"
  value       = aws_cloudwatch_log_group.foodie-cw-log-grp.arn
}

output "sns_topic_arn" {
  description = "SNS topic ARN for CloudWatch notifications"
  value       = aws_sns_topic.foodie_alerts.arn
}
