terraform {
  backend "s3" {
    bucket         = "foodie-devops-terraform-state-ksajeb-2026"
    key            = "foodie/terraform.tfstate"
    region         = "ap-south-1"
    encrypt        = true
    use_lockfile   = true
    dynamodb_table = "foodie-terraform-locks"
  }
}
