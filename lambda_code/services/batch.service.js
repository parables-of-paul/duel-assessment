class BatchService {
    constructor(batchSize = 10, maxRetries = 5, backoffPeriod = 1000) {
        this.batchSize = parseInt(batchSize);
        this.maxRetries = parseInt(maxRetries);
        this.backoffPeriod = parseInt(backoffPeriod);
    }

    async processBatch(records, processFunction) {
        const results = {
            successful: [],
            failed: []
        };

        // Process records in smaller chunks
        for (let i = 0; i < records.length; i += this.batchSize) {
            const batch = records.slice(i, i + this.batchSize);
            
            // Process each record in the batch concurrently
            const batchResults = await Promise.allSettled(
                batch.map(record => this.processWithRetry(record, processFunction))
            );

            // Separate successful and failed results
            batchResults.forEach((result, index) => {
                if (result.status === 'fulfilled') {
                    results.successful.push({
                        record: batch[index],
                        result: result.value
                    });
                } else {
                    results.failed.push({
                        record: batch[index],
                        error: result.reason
                    });
                }
            });
        }

        return results;
    }

    async processWithRetry(record, processFunction, attempt = 1) {
        try {
            return await processFunction(record);
        } catch (error) {
            if (attempt >= this.maxRetries) {
                throw new Error(`Failed after ${attempt} attempts: ${error.message}`);
            }

            // Exponential backoff
            const delay = this.backoffPeriod * Math.pow(2, attempt - 1);
            await new Promise(resolve => setTimeout(resolve, delay));
            
            return this.processWithRetry(record, processFunction, attempt + 1);
        }
    }
}

module.exports = BatchService;