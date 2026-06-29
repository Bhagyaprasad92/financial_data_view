const fs = require('fs');
const path = require('path');
const { chain } = require('stream-json');
const { parser } = require('stream-json/Parser');
const { streamArray } = require('stream-json/streamers/StreamArray');
const mongoose = require('mongoose');

// Define a simple Schema for your transactions
const TransactionSchema = new mongoose.Schema({}, { strict: false });
const Transaction = mongoose.model('Transaction', TransactionSchema);

const MONGO_URI = 'mongodb://localhost:27017/financial_db'; // Adjust as needed
const CHUNK_SIZE = 5000;

async function ingestFile(filePath) {
    console.log(`Starting ingestion for: ${filePath}`);
    
    const pipeline = chain([
        fs.createReadStream(filePath),
        parser(),
        streamArray()
    ]);

    let batch = [];
    let totalInserted = 0;

    for await (const { value } of pipeline) {
        batch.push({
            insertOne: { document: value }
        });

        if (batch.length >= CHUNK_SIZE) {
            await Transaction.bulkWrite(batch);
            totalInserted += batch.length;
            console.log(`Successfully indexed ${totalInserted} records...`);
            batch = []; // Clear memory
        }
    }

    // Flush remaining records
    if (batch.length > 0) {
        await Transaction.bulkWrite(batch);
        totalInserted += batch.length;
    }

    console.log(`Completed. Total inserted from ${path.basename(filePath)}: ${totalInserted}`);
}

async function main() {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB.');

    // Run both parts sequentially to preserve system memory
    await ingestFile(path.join(__dirname, 'public/transactions-part3.json'));
    await ingestFile(path.join(__dirname, 'public/transactions-part4.json'));

    await mongoose.disconnect();
    console.log('Database connection gracefully closed.');
}

main().catch(err => {
    console.error('Fatal Ingestion Error:', err);
    process.exit(1);
});