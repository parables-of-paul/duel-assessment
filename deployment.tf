resource "aws_s3_bucket" "deployment_bucket" {
  bucket = "duel-etl-deployment-be"
  tags = {
    Name = "Lambda-Deployment-Bucket"
  }
}

resource "aws_s3_bucket_public_access_block" "deployment_bucket_block" {
  bucket = aws_s3_bucket.deployment_bucket.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

## Required Data Archive Zipping Resource (Local Zip Creation) ##

data "archive_file" "lambda_zip" {
  type        = "zip"
  source_dir  = "lambda_code"
  output_path = "lambda_deployment_package.zip"
}

## S3 Object for Deployment ##

# Upload the generated zip file to the new S3 deployment bucket
resource "aws_s3_object" "lambda_deployment_package" {
  bucket = aws_s3_bucket.deployment_bucket.id
  key    = "lambda_deployment_package.zip"
  source = data.archive_file.lambda_zip.output_path
  etag   = filemd5(data.archive_file.lambda_zip.output_path) # Forces update when code changes
}