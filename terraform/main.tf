# networking config
module "networking" {
  source = "./modules/networking"

  project_name         = var.project_name
  vpc_cidr             = var.vpc_cidr
  public_subnet_cidrs  = var.public_subnet_cidrs
  private_subnet_cidrs = var.private_subnet_cidrs
}



# security config
module "security" {
  source = "./modules/security"

  project_name   = "${var.project_name}-${terraform.workspace}"
  vpc_id         = module.networking.vpc_id
  container_port = 5000
}



# compute config
module "compute" {
  source = "./modules/compute"

  project_name          = "${var.project_name}-${terraform.workspace}"
  vpc_id                = module.networking.vpc_id
  public_subnet_ids     = module.networking.public_subnet_ids
  alb_security_group_id = module.security.alb_security_group_id


  # Task definition configuration
  aws_region             = var.aws_region
  ecs_execution_role_arn = module.security.ecs_execution_role_arn
  ecs_task_role_arn      = module.security.ecs_task_role_arn

  log_group_name = module.monitoring.log_group_name

  image_tag = var.image_tag

  backend_environment = var.backend_environment
  backend_secrets     = var.backend_secrets

  private_subnet_ids    = module.networking.private_subnet_ids
  ecs_security_group_id = module.security.ecs_security_group_id
}



# monitoring config
module "monitoring" {
  source = "./modules/monitoring"

  project_name       = "${var.project_name}-${terraform.workspace}"
  log_retention_days = var.log_retention_days

  ecs_cluster_name      = module.compute.ecs_cluster_name
  frontend_service_name = module.compute.frontend_ecs_service_name
  backend_service_name  = module.compute.backend_ecs_service_name
  alb_arn_suffix        = module.compute.alb_arn_suffix

  frontend_target_group_arn_suffix = module.compute.frontend_target_group_arn_suffix
  backend_target_group_arn_suffix  = module.compute.backend_target_group_arn_suffix
  alarm_email = var.alarm_email

  ecs_cluster_name      = module.compute.ecs_cluster_name
  frontend_service_name = module.compute.frontend_ecs_service_name
  backend_service_name  = module.compute.backend_ecs_service_name
  alb_arn_suffix        = module.compute.alb_arn_suffix
}
