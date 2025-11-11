'use strict';
const MongoService = require('../services/mongo.service');
const headers = require('../functions/headers');
const UploadClean = require('../data/models/UploadClean');
const UploadDirty = require('../data/models/UploadDirty');

module.exports.handler = async (event) => {
    try {
        console.log(event);
        const {property, value} = event.queryStringParameters;
        const mongoService = new MongoService();
        await mongoService.connectToDB(process.env.MONGO_DB_URL);
        let recordFetched = await mongoService.fetchRecord(UploadClean, {[property]: value})
        if(recordFetched === null){
            recordFetched = await mongoService.fetchRecord(UploadDirty, {[property]: value})
        }
        console.log('recordFetched');
        console.log(recordFetched);
        if(recordFetched !== null){
            return {
                statusCode: 200,
                headers: headers,
                body: JSON.stringify({
                    data: recordFetched
                })
            }
        } else {
            return {
                statusCode: 204,
                headers: headers,
                body: JSON.stringify({
                    data: null,
                    message: "No Data found"
                })
            }
        }
    }
    catch{
        return {
            statusCode: 500,
            headers: headers,
            body: JSON.stringify({
                message: "Error in queryLambda"
            })
        }
    }
}