# s3 bucket for terraform state
resource "aws_s3_bucket" "foodie_terraform_state" {
  bucket = var.state_bucket_name

  lifecycle {
    prevent_destroy = true
  }

  tags = {
    Name = "foodie_terraform_state"
  }
}


# s3 bucket versioning
resource "aws_s3_bucket_versioning" "versioning_example" {
  bucket = aws_s3_bucket.foodie_terraform_state.id

  versioning_configuration {
    status = "Enabled"
  }
}

# s3 server-side encryption
resource "aws_s3_bucket_server_side_encryption_configuration" "foodie_terraform_state" {
  bucket = aws_s3_bucket.foodie_terraform_state.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}


# to block public access
resource "aws_s3_bucket_public_access_block" "foodie_terraform_state" {
  bucket = aws_s3_bucket.foodie_terraform_state.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}
