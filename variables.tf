variable "aws_region" {
  description = "The AWS region to deploy to."
  type        = string
  default     = "INSERT AWS REGION"
}

variable "aws_access_key" {
  description = "AWS access key (placeholder - use environment variables or IAM roles in production)"
  type        = string
  default     = "AWS_ACCESS_KEY_GOES_HERE"
}

variable "aws_secret_key" {
  description = "AWS secret key (placeholder - use environment variables or IAM roles in production)"
  type        = string
  default     = "AWS_SECRET_KEY_GOES_HERE"
  sensitive   = true
}

variable "lambda_s3_key" {
  description = "S3 Key for the Lambda deployment package zip file"
  type        = string
  default     = "lambda_deployment_package.zip"
}

variable "s3_ingress_bucket_name" {
  description = "Name for the S3 bucket."
  type        = string
  default     = "ambassador-data-dirty-dev"
}