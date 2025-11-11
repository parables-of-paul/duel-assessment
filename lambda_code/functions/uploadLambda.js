'use strict';

const headers = require('../functions/headers');
const MongoService = require('../services/mongo.service');
const BatchService = require('../services/batch.service');

module.exports.handler = async (event) => {
    const mongoService = new MongoService();
    await mongoService.connectToDB(process.env.MONGO_DB_URL);
    const upload = async (message) => {
        try {
            let referralQueue = message.eventSourceARN;
            let record = message.body;
            console.log(record);
            console.log(referralQueue);
            for(let i = 0; i < 2; i++){
                if(typeof record === 'string'){
                record = JSON.parse(record)
                }
            }
            const collection = mongoService.collectionDecider(referralQueue);
            const recordCreated = await mongoService.createRecord(collection, record)
            console.log(recordCreated);
            return {
                statusCode: 200,
                headers: headers,
                body: JSON.stringify({
                    message: "Record successfully created"
                })
            }
        }
        catch {
            console.error("Error uploading to mongo DB");
            return {
                statusCode: 500,
                headers: headers,
                body: JSON.stringify({
                    message: "An error occurred in upload Lambda"
                })
            }
        }
    }
     const batchService = new BatchService(process.env.BATCH_SIZE, process.env.MAX_RETRIES, process.env.BACKOFF_PERIOD);
    try {
        const results = await batchService.processBatch(event.Records, upload);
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