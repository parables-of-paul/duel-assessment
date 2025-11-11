terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.2.0"
    }
    archive = {
      source  = "hashicorp/archive"
      version = "~> 2.4"
    }
  }
}

# Configure the AWS Provider
provider "aws" {
  region                  = var.aws_region
  access_key              = var.aws_access_key
  secret_key              = var.aws_secret_key
}

locals {
  envs = {
    BASE_API_URI = "INSERT API GATEWAY BASE URL"
    MONGO_DB_URL = "INSERT MONGO DB URL"
    AWS_PARSE_QUEUE = "INSERT AWS SQS QUEUE"
    AWS_TRANSFORM_QUEUE = "INSERT AWS SQS QUEUE"
    AWS_UPLOAD_CLEAN_QUEUE = "INSERT AWA SQS QUEUE"
    AWS_UPLOAD_DIRTY_QUEUE = "INSERT AWA SQS QUEUE"
    AWS_DUMP_QUEUE = "INSERT AWS SQS QUEUE"
    BATCH_SIZE = "10"
    MAX_RETRIES = "5"
    BACKOFF_PERIOD = "1000"
  }
}