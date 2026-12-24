# frontend cpu alarm
resource "aws_cloudwatch_metric_alarm" "frontend_cpu" {
  alarm_name          = "${var.project_name}-frontend-high-cpu"
  alarm_description   = "Frontend ECS CPU utilization is above 80%"
  comparison_operator = "GreaterThanOrEqualToThreshold"

  evaluation_periods = 2
  metric_name        = "CPUUtilization"
  namespace          = "AWS/ECS"
  period             = 300
  statistic          = "Average"
  threshold          = 80
  treat_missing_data = "notBreaching"

  dimensions = {
    ClusterName = var.ecs_cluster_name
    ServiceName = var.frontend_service_name
  }

  alarm_actions = [aws_sns_topic.foodie_alerts.arn]
}


# backend cpu alarm
resource "aws_cloudwatch_metric_alarm" "backend_cpu" {
  alarm_name          = "${var.project_name}-backend-high-cpu"
  alarm_description   = "Backend ECS CPU utilization is above 80%"
  comparison_operator = "GreaterThanOrEqualToThreshold"

  evaluation_periods = 2
  metric_name        = "CPUUtilization"
  namespace          = "AWS/ECS"
  period             = 300
  statistic          = "Average"
  threshold          = 80
  treat_missing_data = "notBreaching"

  dimensions = {
    ClusterName = var.ecs_cluster_name
    ServiceName = var.backend_service_name
  }
  alarm_actions = [aws_sns_topic.foodie_alerts.arn]
}




# frontend memory alarm 
resource "aws_cloudwatch_metric_alarm" "frontend_memory" {
  alarm_name          = "${var.project_name}-frontend-high-memory"
  alarm_description   = "Frontend ECS memory utilization is above 75%"
  comparison_operator = "GreaterThanOrEqualToThreshold"

  evaluation_periods = 2
  metric_name        = "MemoryUtilization"
  namespace          = "AWS/ECS"
  period             = 300
  statistic          = "Average"
  threshold          = 80
  treat_missing_data = "notBreaching"

  dimensions = {
    ClusterName = var.ecs_cluster_name
    ServiceName = var.frontend_service_name
  }

  alarm_actions = [aws_sns_topic.foodie_alerts.arn]
}





# backend memory alarm
resource "aws_cloudwatch_metric_alarm" "backend_memory" {
  alarm_name          = "${var.project_name}-backend-high-memory"
  alarm_description   = "Backend ECS memory utilization is above 80%"
  comparison_operator = "GreaterThanOrEqualToThreshold"

  evaluation_periods = 2
  metric_name        = "MemoryUtilization"
  namespace          = "AWS/ECS"
  period             = 300
  statistic          = "Average"
  threshold          = 80
  treat_missing_data = "notBreaching"

  dimensions = {
    ClusterName = var.ecs_cluster_name
    ServiceName = var.backend_service_name
  }

  alarm_actions = [aws_sns_topic.foodie_alerts.arn]
}
