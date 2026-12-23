# CloudWatch Log Group for ECS Containers
resource "aws_cloudwatch_log_group" "foodie-cw-log-grp" {
  name              = "/ecs/${var.project_name}"
  retention_in_days = var.log_retention_days

  tags = {
    Name    = "${var.project_name}-logs"
    Project = var.project_name
  }
}
