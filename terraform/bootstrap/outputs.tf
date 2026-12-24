output "terraform_state_bucket_name" {
  description = "S3 bucket storing Terraform state"
  value       = aws_s3_bucket.foodie_terraform_state.bucket
}

output "terraform_state_bucket_arn" {
  description = "S3 bucket ARN"
  value       = aws_s3_bucket.foodie_terraform_state.arn
}

output "terraform_lock_table_name" {
  description = "DynamoDB state locking table"
  value       = aws_dynamodb_table.terraform_locks.name
}
