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
}



# monitoring config
module "monitoring" {
  source = "./modules/monitoring"

  project_name       = "${var.project_name}-${terraform.workspace}"
  log_retention_days = var.log_retention_days
}
