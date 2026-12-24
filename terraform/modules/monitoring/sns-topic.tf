# sns topic for notification
resource "aws_sns_topic" "foodie_alerts" {
  name = "${var.project_name}-alerts"

  tags = {
    Name    = "${var.project_name}-alerts"
    Project = var.project_name
  }
}


# sns topic subscription to send notification on the email but we can also use mobile no./slack etc
resource "aws_sns_topic_subscription" "email" {
  count = var.alarm_email != "" ? 1 : 0

  topic_arn = aws_sns_topic.foodie_alerts.arn
  protocol  = "email"
  endpoint  = var.alarm_email
}
