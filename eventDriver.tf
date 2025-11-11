## AWS SQS Dead Letter Queues (DLQs) ##

resource "aws_sqs_queue" "upload_dirty_dlq" {
  name = "upload-dirty-dlq"
  # Standard DLQ configuration
  message_retention_seconds = 604800 # 7 days
}

resource "aws_sqs_queue" "parse_dlq" {
  name = "parse-dlq"
  # Standard DLQ configuration
  message_retention_seconds = 604800 # 7 days
}

resource "aws_sqs_queue" "upload_clean_dlq" {
  name = "upload-clean-dlq"
  # Standard DLQ configuration
  message_retention_seconds = 604800 # 7 days
}

resource "aws_sqs_queue" "dump_dlq" {
  name = "dump-dlq"
  # Standard DLQ configuration
  message_retention_seconds = 604800 # 7 days
}

resource "aws_sqs_queue" "transform_dlq" {
  name = "transform-dlq"
  message_retention_seconds = 604800
}


## AWS SQS Queues (Updated with Redrive Policy) ##

resource "aws_sqs_queue" "parse_queue" {
  name                       = "parse-queue"
  delay_seconds              = 0
  max_message_size           = 262144
  message_retention_seconds  = 1209600
  receive_wait_time_seconds  = 20
  visibility_timeout_seconds = 900
  
  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.parse_dlq.arn
    maxReceiveCount     = 5
  })
}

resource "aws_sqs_queue" "upload_dirty_queue" {
  name                       = "upload-dirty-queue"
  delay_seconds              = 0
  max_message_size           = 262144
  message_retention_seconds  = 1209600
  receive_wait_time_seconds  = 20
  visibility_timeout_seconds = 900
  
  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.upload_dirty_dlq.arn
    maxReceiveCount     = 5
  })
}

resource "aws_sqs_queue" "transform_queue" {
  name                       = "transform-queue"
  delay_seconds              = 0
  max_message_size           = 262144
  message_retention_seconds  = 1209600
  receive_wait_time_seconds  = 20
  visibility_timeout_seconds = 900

  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.transform_dlq.arn
    maxReceiveCount     = 5
  })
}

resource "aws_sqs_queue" "upload_clean_queue" {
  name                       = "upload-clean-queue"
  delay_seconds              = 0
  max_message_size           = 262144
  message_retention_seconds  = 1209600
  receive_wait_time_seconds  = 20
  visibility_timeout_seconds = 900

  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.upload_clean_dlq.arn
    maxReceiveCount     = 5
  })
}

resource "aws_sqs_queue" "dump_queue" {
  name                       = "dump-queue"
  delay_seconds              = 0
  max_message_size           = 262144
  message_retention_seconds  = 1209600
  receive_wait_time_seconds  = 20
  visibility_timeout_seconds = 900

  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.dump_dlq.arn
    maxReceiveCount     = 5
  })
}

## SQS to Lambda Event Source Mappings ##

resource "aws_lambda_event_source_mapping" "upload_dirty_mapping" {
  event_source_arn = aws_sqs_queue.upload_dirty_queue.arn
  function_name    = aws_lambda_function.upload_lambda.arn
  batch_size       = 10
  maximum_batching_window_in_seconds = 30
  scaling_config {
    maximum_concurrency = 100
  }
}

resource "aws_lambda_event_source_mapping" "transform_mapping" {
  event_source_arn = aws_sqs_queue.transform_queue.arn
  function_name    = aws_lambda_function.transform_lambda.arn
  batch_size       = 10
  maximum_batching_window_in_seconds = 30
  scaling_config {
    maximum_concurrency = 100
  }
}

resource "aws_lambda_event_source_mapping" "upload_clean_mapping" {
  event_source_arn = aws_sqs_queue.upload_clean_queue.arn
  function_name    = aws_lambda_function.upload_lambda.arn
  batch_size       = 10
  maximum_batching_window_in_seconds = 30
  scaling_config {
    maximum_concurrency = 100
  }
}


resource "aws_lambda_event_source_mapping" "parse_mapping" {
  event_source_arn = aws_sqs_queue.parse_queue.arn
  function_name    = aws_lambda_function.parsing_lambda.arn
  batch_size       = 10
  maximum_batching_window_in_seconds = 30
  scaling_config {
    maximum_concurrency = 100
  }
}

resource "aws_lambda_event_source_mapping" "dump_mapping" {
  event_source_arn = aws_sqs_queue.dump_queue.arn
  function_name    = aws_lambda_function.upload_lambda.arn
  batch_size       = 10
  maximum_batching_window_in_seconds = 30
  scaling_config {
    maximum_concurrency = 100
  }
}

## AWS Event Bridge ##
# ... (EventBridge resources remain the same as the previous configuration)

# Custom Event Bus
resource "aws_cloudwatch_event_bus" "ambassador_bus" {
  name = "ambassador-data-ingress"
}

# Rule to filter S3 Object Create Events (via CloudTrail)
resource "aws_cloudwatch_event_rule" "s3_object_create_rule" {
  name          = "s3-object-create-event-rule"
  event_bus_name = aws_cloudwatch_event_bus.ambassador_bus.name

  event_pattern = jsonencode({
    source = ["aws.s3"],
    detail-type = ["AWS API Call via CloudTrail"],
    detail = {
      eventSource = ["s3.amazonaws.com"],
      eventName = ["PutObject", "CopyObject", "CompleteMultipartUpload"]
    }
  })
}

# Target to send the event to the parsing-lambda
resource "aws_cloudwatch_event_target" "parsing_lambda_target" {
  rule      = aws_cloudwatch_event_rule.s3_object_create_rule.name
  arn       = aws_lambda_function.parsing_lambda.arn
  event_bus_name = aws_cloudwatch_event_bus.ambassador_bus.name
}

# Permission for EventBridge to invoke the Lambda
resource "aws_lambda_permission" "allow_eventbridge" {
  statement_id  = "AllowExecutionFromEventBridge"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.parsing_lambda.function_name
  principal     = "events.amazonaws.com"
  source_arn    = aws_cloudwatch_event_rule.s3_object_create_rule.arn
}