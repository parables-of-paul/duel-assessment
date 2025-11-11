## Lambda Execution Role ##
resource "aws_iam_role" "lambda_exec_role" {
  name = "lambda-execution-role-ambassador"

  assume_role_policy = jsonencode({
    Version = "2012-10-17",
    Statement = [
      {
        Action = "sts:AssumeRole",
        Effect = "Allow",
        Principal = {
          Service = "lambda.amazonaws.com"
        }
      }
    ]
  })
}

# Attach basic logging policy
resource "aws_iam_role_policy_attachment" "lambda_logging" {
  role       = aws_iam_role.lambda_exec_role.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

# Add S3 read policy
resource "aws_iam_policy" "lambda_s3_policy" {
  name = "lambda-s3-read-policy"

  policy = jsonencode({
    Version = "2012-10-17",
    Statement = [
      {
        Effect = "Allow",
        Action = [
          "s3:GetObject",
          "s3:ListBucket"
        ],
        Resource = [
          "arn:aws:s3:::ambassador-data-dirty-dev/*",
          "arn:aws:s3:::ambassador-data-dirty-dev"
        ]
      }
    ]
  })
}

# Attach S3 policy to Lambda role
resource "aws_iam_role_policy_attachment" "lambda_s3_policy_attach" {
  role       = aws_iam_role.lambda_exec_role.name
  policy_arn = aws_iam_policy.lambda_s3_policy.arn
}

# Policy to allow EventBridge and SQS access
resource "aws_iam_policy" "lambda_custom_policy" {
  name = "lambda-custom-policy-ambassador"

  policy = jsonencode({
    Version = "2012-10-17",
    Statement = [
      {
        Action = [
          "events:PutEvents",
          "sqs:SendMessage",
          "sqs:ReceiveMessage",
          "sqs:DeleteMessage",
          "sqs:GetQueueAttributes"
        ],
        Resource = "*",
        Effect   = "Allow"
      }
    ]
  })
}

resource "aws_iam_role_policy_attachment" "lambda_custom_policy_attach" {
  role       = aws_iam_role.lambda_exec_role.name
  policy_arn = aws_iam_policy.lambda_custom_policy.arn
}

# ... (IAM Role and Policies remain the same) ...

## Lambda Functions ##

resource "aws_lambda_function" "parsing_lambda" {
  function_name    = "parsing-lambda"
  role             = aws_iam_role.lambda_exec_role.arn
  handler          = "./functions/parsingLambda.handler"
  runtime          = "nodejs22.x"
  s3_bucket = aws_s3_object.lambda_deployment_package.bucket
  s3_key    = aws_s3_object.lambda_deployment_package.key
  # Forces replacement if the code zip changes
  source_code_hash = data.archive_file.lambda_zip.output_base64sha256 
  memory_size      = 1024
  timeout          = 900

  environment {
      variables = local.envs
    }
}

resource "aws_lambda_function" "transform_lambda" {
  function_name    = "transform-lambda"
  role             = aws_iam_role.lambda_exec_role.arn
  handler          = "./functions/transformLambda.handler"
  runtime          = "nodejs22.x"
  s3_bucket = aws_s3_object.lambda_deployment_package.bucket
  s3_key    = aws_s3_object.lambda_deployment_package.key
  source_code_hash = data.archive_file.lambda_zip.output_base64sha256
  memory_size      = 1024
  timeout          = 900

  environment {
      variables = local.envs
    }
}

resource "aws_lambda_function" "upload_lambda" {
  function_name    = "upload-lambda"
  role             = aws_iam_role.lambda_exec_role.arn
  handler          = "./functions/uploadLambda.handler"
  runtime          = "nodejs22.x"
  s3_bucket = aws_s3_object.lambda_deployment_package.bucket
  s3_key    = aws_s3_object.lambda_deployment_package.key
  source_code_hash = data.archive_file.lambda_zip.output_base64sha256
  memory_size      = 1024
  timeout          = 900

  environment {
      variables = local.envs
    }
}


resource "aws_lambda_function" "query_lambda" {
  function_name    = "query-lambda"
  role             = aws_iam_role.lambda_exec_role.arn
  handler          = "./functions/queryLambda.handler"
  runtime          = "nodejs22.x"
  s3_bucket        = aws_s3_object.lambda_deployment_package.bucket
  s3_key           = aws_s3_object.lambda_deployment_package.key
  source_code_hash = data.archive_file.lambda_zip.output_base64sha256
  timeout          = 30

  environment {
      variables = local.envs
    }
}

resource "aws_lambda_function" "data_health_lambda" {
  function_name    = "data-health-lambda"
  role             = aws_iam_role.lambda_exec_role.arn
  handler          = "./functions/dataHealthLambda.handler"
  runtime          = "nodejs22.x"
  s3_bucket        = aws_s3_object.lambda_deployment_package.bucket
  s3_key           = aws_s3_object.lambda_deployment_package.key
  source_code_hash = data.archive_file.lambda_zip.output_base64sha256
  timeout          = 30

  environment {
      variables = local.envs
    }
}

# Add CloudWatch Log Groups
resource "aws_cloudwatch_log_group" "query_lambda_logs" {
  name              = "/aws/lambda/${aws_lambda_function.query_lambda.function_name}"
  retention_in_days = 14
}

resource "aws_cloudwatch_log_group" "data_health_lambda_logs" {
  name              = "/aws/lambda/${aws_lambda_function.data_health_lambda.function_name}"
  retention_in_days = 14
}

# Explicitly create log groups to manage retention settings
resource "aws_cloudwatch_log_group" "parsing_lambda_logs" {
  name              = "/aws/lambda/${aws_lambda_function.parsing_lambda.function_name}"
  retention_in_days = 14
}


resource "aws_cloudwatch_log_group" "transform_lambda_logs" {
  name              = "/aws/lambda/${aws_lambda_function.transform_lambda.function_name}"
  retention_in_days = 14
}

resource "aws_cloudwatch_log_group" "upload_lambda_logs" {
  name              = "/aws/lambda/${aws_lambda_function.upload_lambda.function_name}"
  retention_in_days = 14
}