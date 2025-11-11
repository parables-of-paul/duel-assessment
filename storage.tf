## AWS S3 Bucket ##

resource "aws_s3_bucket" "dirty_data_bucket" {
  bucket = var.s3_ingress_bucket_name
  tags = {
    Name = "ambassador-data-dirty-ingress"
  }
}


resource "aws_s3_bucket_public_access_block" "dirty_data_block" {
  bucket = aws_s3_bucket.dirty_data_bucket.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}