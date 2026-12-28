# frontend ecs service
resource "aws_ecs_service" "frontend" {
  name            = "${var.project_name}-frontend-service"
  cluster         = aws_ecs_cluster.foodie_ecs_cluster.id
  task_definition = aws_ecs_task_definition.frontend.arn

  desired_count = var.frontend_desired_count
  launch_type   = "FARGATE"

  deployment_minimum_healthy_percent = 100
  deployment_maximum_percent         = 200

  health_check_grace_period_seconds = 60

  network_configuration {
    subnets          = var.private_subnet_ids
    security_groups  = [var.ecs_security_group_id]
    assign_public_ip = false
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.frontend.arn
    container_name   = "foodie-frontend"
    container_port   = 80
  }

  depends_on = [
    aws_lb_listener.http
  ]
  deployment_circuit_breaker {
    enable   = true
    rollback = true
  }

  lifecycle {
    ignore_changes = [desired_count, task_definition]
  }

  tags = {
    Name    = "${var.project_name}-frontend-service"
    Project = var.project_name
  }
}



# backend ecs service
resource "aws_ecs_service" "backend" {
  name            = "${var.project_name}-backend-service"
  cluster         = aws_ecs_cluster.foodie_ecs_cluster.id
  task_definition = aws_ecs_task_definition.backend.arn

  desired_count = var.backend_desired_count
  launch_type   = "FARGATE"

  deployment_minimum_healthy_percent = 100
  deployment_maximum_percent         = 200

  health_check_grace_period_seconds = 60

  network_configuration {
    subnets          = var.private_subnet_ids
    security_groups  = [var.ecs_security_group_id]
    assign_public_ip = false
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.backend.arn
    container_name   = "foodie-backend"
    container_port   = 5000
  }

  depends_on = [
    aws_lb_listener_rule.backend
  ]

  deployment_circuit_breaker {
    enable   = true
    rollback = true
  }

  lifecycle {
    ignore_changes = [desired_count, task_definition]
  }
  tags = {
    Name    = "${var.project_name}-backend-service"
    Project = var.project_name
  }
}
