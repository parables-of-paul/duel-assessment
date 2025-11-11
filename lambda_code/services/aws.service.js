const AWS = require('aws-sdk');
const { S3Client, GetObjectCommand } = require("@aws-sdk/client-s3");
class AWSService {
    configAWSClient(){
        AWS.config.update({region: "us-east-1"});
    }
    
    configSQS(){
        console.log('configuring aws-sqs...');
        const sqs = new AWS.SQS({apiVersion: "2012-11-05"})
        return sqs
    }
    
    async sendMessageToQueue(messageBody, sqs, destination){
      console.log('sendMessageToQueue fired');
      let params;
      let data;
      if(typeof messageBody !== 'string'){
        data = JSON.stringify(messageBody)
      }
      switch(true){
        case (destination === 'parse'):
          console.log('posting to parse queue...');
          params = {
            QueueUrl: process.env.AWS_PARSE_QUEUE,
            MessageBody: data
          };
          break;
        case (destination === 'transform'):
          console.log('posting to transform queue...');
          params = {
            QueueUrl: process.env.AWS_TRANSFORM_QUEUE,
            MessageBody: data
          };
          break;
        case (destination === 'upload-clean'):
          console.log('posting to upload-clean queue...');
          params = {
            QueueUrl: process.env.AWS_UPLOAD_CLEAN_QUEUE,
            MessageBody: data
          };
          break;
        case (destination === 'upload-dirty'):
          console.log('posting to upload-dirty queue...');
          params = {
            QueueUrl: process.env.AWS_UPLOAD_DIRTY_QUEUE,
            MessageBody: data
          };
          break;
        case (destination === 'dump'):
          console.log('posting to dump queue...');
          params = {
            QueueUrl: process.env.AWS_DUMP_QUEUE,
            MessageBody: data
          };
          break;
        default:
          console.log('default, dump queue...');
          params = {
            QueueUrl: process.env.AWS_DUMP_QUEUE,
            MessageBody: data
          };
          break;
      }
      try {
        console.log('params');
        console.log(params);
        const sqsResponse = await sqs.sendMessage(params).promise();
        console.log("Message sent to SQS, ID: ", sqsResponse.MessageId);
      }
      catch(error){
        console.error("Error in SQS attempt: ", error);
      }
    }

    async getJsonFromS3(bucketName, key) {
      console.log('getJson from S3');
      console.log(arguments);
      const client = new S3Client({ region: "us-east-1" });
  
      try {
        const command = new GetObjectCommand({
          Bucket: bucketName,
          Key: key,
        });
        
        const response = await client.send(command);
        
        // Convert the readable stream to string data
        const streamToString = (stream) =>
          new Promise((resolve, reject) => {
            const chunks = [];
            stream.on("data", (chunk) => chunks.push(chunk));
            stream.on("error", reject);
            stream.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
          });
        
        const stringData = await streamToString(response.Body);
        return stringData 
      }
      catch (error) {
        console.error("Error fetching from S3:", error);
        throw error;
      }
    }
}

module.exports = AWSService;