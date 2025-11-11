'use strict'
const JSONService = require('../services/json.service');
const headers = require('../functions/headers');
const AWSService = require('../services/aws.service');
const BatchService = require('../services/batch.service');

module.exports.handler = async (event) => {
    const parse = async (message) => {
        console.log('parsingLambda triggered');
        try {
            const awsService = new AWSService();
            console.log(event);
            const objectDetails = JSON.parse(message.body).detail;
            console.log(objectDetails);
            let record = await awsService.getJsonFromS3(objectDetails?.bucket?.name, objectDetails?.object?.key);
            console.log('record');
            console.log(record);
            awsService.configAWSClient()        
            const sqsClient = awsService.configSQS();
            if(typeof record === 'string'){
                if(record[0] !== "{" && record[1] !== "{"){
                    console.log('no opening bracket found, adding...');
                    record = "\"{" + record.slice(1);
                }
                if(record[(record.length -2)] !== "}" && record[(record.length -1)] !== "}"){
                    console.log('no closing bracket found, adding...');
                    record = record.slice(0, (record.length - 2)) + record.slice((record.length - 2), (record.length - 1)) + "}" + "\"";
                }
            } else {
                record = JSON.stringify(record)
            }
            const jsonService = new JSONService();
            let isRecordValidJson = jsonService.syntaxValidateJSON(record);
            let isRecordSchemaValid;
            if(!isRecordValidJson.isValid){
                console.log("Data beyond salvage, sending to dump queue...");
                await awsService.sendMessageToQueue(isRecordValidJson.data, sqsClient, 'dump');
            } else {
                console.log('sending to transform queue....');
                await awsService.sendMessageToQueue(isRecordValidJson.data, sqsClient, 'transform');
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
        const results = await batchService.processBatch(event.Records, parse);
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