'use strict';
const JSONService = require('../services/json.service');
const headers = require('./headers');
const AWSService = require('../services/aws.service');
const BatchService = require('../services/batch.service');

module.exports.handler = async (event) => {
  const transform = async (message) => {
      console.log('transformLambda triggered');
      try {
          let record = message.body;
          for(let i = 0; i < 2; i++){
            if(typeof record === 'string'){
              record = JSON.parse(record)
            }
          }
          const awsService = new AWSService();
          awsService.configAWSClient()        
          const sqsClient = awsService.configSQS();
          const jsonService = new JSONService();
          const hasUserId = jsonService.validateUuidStrings(record, 'user_id');
          if(hasUserId){
            record = await jsonService.schemaValidateJSON(record);
            record = jsonService.emailValidator(record);
            record = jsonService.tikTokHandleValidator(record);
            record = jsonService.instagramHandleValidator(record);
            if(record.advocacy_programs.length > 0){
              console.log('advocacy programs present');
              let programQualityArray = []
              let taskQualityArray = [];
              record.advocacy_programs.forEach((program, index) => {
                console.log(index);
                let isProgValid = jsonService.validateUuidStrings(program, `program_id`);
                programQualityArray.push(isProgValid);
                if(program.tasks_completed.length > 0){
                  program.tasks_completed.forEach((task) => {
                    let isTaskValid = jsonService.validateUuidStrings(task, `task_id`);
                    taskQualityArray.push(isTaskValid);
                  })
                }
              })
              console.log('end of program loop, time to assess');
              if(programQualityArray.find((program) => program === false) !== undefined || taskQualityArray.find((task) => task === false) !== undefined){
                console.log('invalid Program or Task IDs present, sending to dump queue');
                await awsService.sendMessageToQueue(record, sqsClient, 'dump')
                return {
                  statusCode: 200,
                  headers: headers,
                  body: JSON.stringify({message: "Bad ID's data sent to dump queue"})
                }
              } else {
                console.log('all uuids present');
              }
            } else {
              console.log(`record.advocacy_programs.length == ${record.advocacy_programs.length}`)
            }
          } else {
            console.log('invalid userId present, sending to dump queue');
            record = await jsonService.schemaValidateJSON(record);
            await awsService.sendMessageToQueue(record, sqsClient, 'dump');
            return {
              statusCode: 200,
              headers: headers,
              body: JSON.stringify({message: "Bad ID's data sent to dump queue"})
            }
          }
          const dataQuality = jsonService.assessQualityOfData(record);
          console.log("===========> DATA QUALITY <========");
          console.log(dataQuality);
          if(!dataQuality){
            console.log('sending to dirty queue');
            await awsService.sendMessageToQueue(record, sqsClient, 'upload-dirty');
          } else {
            console.log('sending to clean queue');
            await awsService.sendMessageToQueue(record, sqsClient, 'upload-clean');
          }
          return {
              statusCode: 200,
              headers: headers,
              body: JSON.stringify({message: "Record passed to queue correctly"})
          }
      }
      catch (error) {
          return {
            statusCode: 500,
            headers: headers,
            body: JSON.stringify({ error: 'Internal server error occured.' }),
          };
    }
  }
  const batchService = new BatchService(process.env.BATCH_SIZE, process.env.MAX_RETRIES, process.env.BACKOFF_PERIOD);
    try {
        const results = await batchService.processBatch(event.Records, transform);
        console.log('Batch processing completed:', {
            totalRecords: event.Records.length,
            successful: results.successful.length,
            failed: results.failed.length
        });

        // If any records failed, throw error to trigger SQS retry
        if (results.failed.length > 0) {
            throw new Error(`Failed to process ${results.failed.length} records`);
        }

        return results;
    }
    catch (error) {
        console.error('Batch processing failed:', error);
        throw error;
    }
}