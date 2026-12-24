# vpc related outputs
output "vpc_id" {
  value = module.networking.vpc_id
}

output "public_subnet_ids" {
  value = module.networking.public_subnet_ids
}

output "private_subnet_ids" {
  value = module.networking.private_subnet_ids
}




# security related outputs
output "alb_security_group_id" {
  value = module.security.alb_security_group_id
}

output "ecs_security_group_id" {
  value = module.security.ecs_security_group_id
}

output "ecs_execution_role_arn" {
  value = module.security.ecs_execution_role_arn
}

output "ecs_task_role_arn" {
  value = module.security.ecs_task_role_arn
}
output "alb_dns_name" {
  description = "Foodie application load balancer DNS"
  value       = module.compute.alb_dns_name
}




#compute related outputs
output "frontend_ecr_repository_url" {
  value = module.compute.frontend_ecr_repository_url
}

output "backend_ecr_repository_url" {
  value = module.compute.backend_ecr_repository_url
}

output "ecs_cluster_name" {
  value = module.compute.ecs_cluster_name
}

output "ecs_cluster_arn" {
  value = module.compute.ecs_cluster_arn
}

output "frontend_task_definition_arn" {
  value = module.compute.frontend_task_definition_arn
}

output "backend_task_definition_arn" {
  value = module.compute.backend_task_definition_arn
}

# ecs service outputs
output "frontend_ecs_service_name" {
  value = module.compute.frontend_ecs_service_name
}

output "backend_ecs_service_name" {
  value = module.compute.backend_ecs_service_name
}
# auto-scaling related
output "frontend_autoscaling_target_arn" {
  value = module.compute.frontend_autoscaling_target_arn
}

output "backend_autoscaling_target_arn" {
  value = module.compute.backend_autoscaling_target_arn
}




# montoring related outputs

output "cloudwatch_log_group_name" {
  description = "Foodie CloudWatch log group"
  value       = module.monitoring.log_group_name
}

output "cloudwatch_log_group_arn" {
  description = "Foodie CloudWatch log group ARN"
  value       = module.monitoring.log_group_arn
}

output "monitoring_sns_topic_arn" {
  value = module.monitoring.sns_topic_arn
}
