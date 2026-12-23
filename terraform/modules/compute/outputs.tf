output "frontend_ecr_repository_url" {
  description = "Frontend ECR repository URL"
  value       = aws_ecr_repository.frontend_foodie_ecr.repository_url
}

output "backend_ecr_repository_url" {
  description = "Backend ECR repository URL"
  value       = aws_ecr_repository.backend_foodie_ecr.repository_url
}

output "ecs_cluster_id" {
  description = "ECS cluster ID"
  value       = aws_ecs_cluster.foodie_ecs_cluster.id
}

output "ecs_cluster_name" {
  description = "ECS cluster name"
  value       = aws_ecs_cluster.foodie_ecs_cluster.name
}

output "ecs_cluster_arn" {
  description = "ECS cluster ARN"
  value       = aws_ecs_cluster.foodie_ecs_cluster.arn
}


output "alb_dns_name" {
  description = "Application Load Balancer DNS name"
  value       = aws_lb.foodie_alb.dns_name
}

output "alb_arn" {
  description = "Application Load Balancer ARN"
  value       = aws_lb.foodie_alb.arn
}

output "alb_arn_suffix" {
  description = "ALB ARN suffix for CloudWatch metrics"
  value       = aws_lb.foodie_alb.arn_suffix
}

output "frontend_target_group_arn" {
  value = aws_lb_target_group.frontend.arn
}

output "backend_target_group_arn" {
  value = aws_lb_target_group.backend.arn
}

# Frontend task definition
output "frontend_task_definition_arn" {
  description = "Frontend ECS task definition ARN"
  value       = aws_ecs_task_definition.frontend.arn
}

# Backend task definition
output "backend_task_definition_arn" {
  description = "Backend ECS task definition ARN"
  value       = aws_ecs_task_definition.backend.arn
}

output "frontend_task_definition_family" {
  value = aws_ecs_task_definition.frontend.family
}

output "backend_task_definition_family" {
  value = aws_ecs_task_definition.backend.family
}

#ecs service outputs
output "frontend_ecs_service_name" {
  description = "Frontend ECS service name"
  value       = aws_ecs_service.frontend.name
}

output "backend_ecs_service_name" {
  description = "Backend ECS service name"
  value       = aws_ecs_service.backend.name
}

# auto scaling related
output "frontend_autoscaling_target_arn" {
  description = "Frontend ECS autoscaling target ARN"
  value       = aws_appautoscaling_target.frontend.arn
}

output "backend_autoscaling_target_arn" {
  description = "Backend ECS autoscaling target ARN"
  value       = aws_appautoscaling_target.backend.arn
}


output "frontend_target_group_arn_suffix" {
  description = "Frontend target group ARN suffix"
  value       = aws_lb_target_group.frontend.arn_suffix
}

output "backend_target_group_arn_suffix" {
  description = "Backend target group ARN suffix"
  value       = aws_lb_target_group.backend.arn_suffix
}


output "alb_arn_suffix" {
  description = "ALB ARN suffix for CloudWatch metrics"
  value       = aws_lb.foodie_alb.arn_suffix
}
