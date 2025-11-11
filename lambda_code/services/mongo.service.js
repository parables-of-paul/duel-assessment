const mongoose = require('mongoose');
const UploadDirtyModel = require('../data/models/UploadDirty.js');
const UploadCleanModel = require('../data/models/UploadClean.js');
const DumpModel = require('../data/models/Dump.js');

class MongoService {
    async connectToDB(dbUrl){
        try {
            console.log(dbUrl);
            await mongoose.connect(`${dbUrl}`)
            console.log('db connected...')
            return
        }
        catch(error){
            console.log('Error in connectToDb');
            console.error(error);
        }
    }

    async fetchRecord(collection, query){
        try {
            console.log('fetching record with following query');
            console.log(query);
            let record = await collection.findOne(query)
            .then((response) => {
                return response
            })
            return record
        }
        catch(error){
            console.log('error finding record in mongoDB');
            console.error(error);
        }
    }

    async createRecord(collection, record){
        try {
            let newRecord = await collection.create(record)
            console.log('newly created record');
            console.log(newRecord);
            return newRecord
        }
        catch(error){
            console.log('error creating record in mongoDB');
            console.error(error);
        }
    }

    collectionDecider(eventSourceArn){
        console.log('collectionDecider fired');
        console.log(arguments);
        switch(true){
            case (eventSourceArn.includes('upload-clean')):
                console.log('clean collection');
                return UploadCleanModel
            break;
            case (eventSourceArn.includes('upload-dirty')):
                console.log('dirty collection');
                return UploadDirtyModel
            break;
            case (eventSourceArn.includes('dump')):
                console.log('dump collection');
                return DumpModel
            break;
            default:
                console.log('default sending to dump');
                return DumpModel
            break;
        }
    }
}

module.exports = MongoService;