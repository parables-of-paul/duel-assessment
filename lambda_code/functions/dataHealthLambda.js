'use strict';
const MongoService = require('../services/mongo.service');
const headers = require('./headers');
const UploadClean = require('../data/models/UploadClean');
const UploadDirty = require('../data/models/UploadDirty');
const Dump = require('../data/models/Dump');
module.exports.handler = async (event) => {
    try {
        console.log(event);
        console.log('data-health-updated');
        const mongoService = new MongoService();
        await mongoService.connectToDB(process.env.MONGO_DB_URL);
        // run counts in parallel
        const [cleanCount, dirtyCount, dumpCount] = await Promise.all([
            UploadClean.countDocuments({}),
            UploadDirty.countDocuments({}),
            Dump.countDocuments({})
        ]);

        console.log(`clean: ${cleanCount}, dirty: ${dirtyCount}, dump: ${dumpCount}`);

        const totalCount = cleanCount + dirtyCount + dumpCount || 0;
        const safeDiv = (num) => (totalCount === 0 ? 0 : (num / totalCount) * 100);

        const cleanPercent = safeDiv(cleanCount);
        const dirtyPercent = safeDiv(dirtyCount);
        const dumpPercent = safeDiv(dumpCount);

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
                cleanCount,
                cleanPercent,
                dirtyCount,
                dirtyPercent,
                dumpCount,
                dumpPercent,
                totalCount
            })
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