# frontend ecr repo
resource "aws_ecr_repository" "frontend_foodie_ecr" {
  name                 = "${var.project_name}-frontend-ecr"
  image_tag_mutability = "MUTABLE"

  image_scanning_configuration {
    scan_on_push = true
  }

  tags = {
    Name    = "${var.project_name}-frontend"
    Project = var.project_name
  }
}


# backend ecr repo
resource "aws_ecr_repository" "backend_foodie_ecr" {
  name                 = "${var.project_name}-backend-ecr"
  image_tag_mutability = "MUTABLE"

  image_scanning_configuration {
    scan_on_push = true
  }

  tags = {
    Name    = "${var.project_name}-backend"
    Project = var.project_name
  }
}


# ecs cluster define
resource "aws_ecs_cluster" "foodie_ecs_cluster" {
  name = "${var.project_name}-cluster"

  setting {
    name  = "containerInsights"
    value = "enabled"
  }

  tags = {
    Name    = "${var.project_name}-ecs-cluster"
    Project = var.project_name
  }
}

