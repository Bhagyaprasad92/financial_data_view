import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const TOTAL_ROWS = 1_000_000;
const CHUNK_SIZE = 250_000; // 4 files (250k each)

const merchants = [
    'TechCorp', 'GlobalMart', 'CloudServe', 'DataFlow', 'NetPrime',
    'FinanceHub', 'RetailMax', 'CodeWorks', 'StreamLine', 'PayDirect',
    'ShopEase', 'WebScale', 'AppNexus', 'DevStack', 'SkyNet Solutions',
    'MetaStore', 'CyberTrade', 'AlphaBank', 'BetaPay', 'GammaTech',
    'DeltaFoods', 'EpsilonAir', 'ZetaMedia', 'ThetaHealth', 'IotaEnergy',
    'KappaLogistics', 'LambdaSoft', 'MuElectronics', 'NuPharma', 'OmicronAuto'
];

const categories = [
    'Technology', 'Retail', 'Food & Dining', 'Healthcare', 'Entertainment',
    'Travel', 'Utilities', 'Insurance', 'Education', 'Finance',
    'Automotive', 'Real Estate', 'Subscription', 'Consulting', 'Manufacturing'
];

const statuses = ['Completed', 'Pending', 'Failed'];

const descriptions = [
    'Monthly subscription payment',
    'One-time purchase',
    'Recurring service fee',
    'Hardware procurement',
    'Software license renewal',
    'Consulting service',
    'Cloud infrastructure cost',
    'Office supplies order',
    'Travel expense reimbursement',
    'Marketing campaign payment',
    'Employee training',
    'Maintenance contract',
    'Data storage fee',
    'API usage charge',
    'Premium support plan'
];

let seed = 42;
function seededRandom() {
    seed = (seed * 1664525 + 1013904223) & 0x7fffffff;
    return seed / 0x7fffffff;
}

function randomItem(arr) {
    return arr[Math.floor(seededRandom() * arr.length)];
}

function randomDate() {
    const start = new Date('2020-01-01').getTime();
    const end = new Date('2025-12-31').getTime();
    return new Date(start + seededRandom() * (end - start)).toISOString();
}

function randomAmount() {
    return Math.round((seededRandom() * 99990 + 10) * 100) / 100;
}

console.log(`Generating ${TOTAL_ROWS.toLocaleString()} transaction records...`);
const startTime = Date.now();

const outputDir = join(__dirname, '..', 'public');
if (!existsSync(outputDir)) {
    mkdirSync(outputDir, { recursive: true });
}

let fileIndex = 1;

for (let i = 0; i < TOTAL_ROWS; i += CHUNK_SIZE) {
    const end = Math.min(i + CHUNK_SIZE, TOTAL_ROWS);
    const records = [];

    for (let j = i; j < end; j++) {
        records.push({
            id: j + 1,
            date: randomDate(),
            merchant: randomItem(merchants),
            category: randomItem(categories),
            amount: randomAmount(),
            status: randomItem(statuses),
            description: randomItem(descriptions)
        });
    }

    const outputPath = join(outputDir, `transactions-part${fileIndex}.json`);
    writeFileSync(outputPath, JSON.stringify(records, null, 2), 'utf-8');

    console.log(`Created: transactions-part${fileIndex}.json (${(end - i).toLocaleString()} records)`);

    fileIndex++;
}

const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
console.log(`\nDone! Generated ${TOTAL_ROWS.toLocaleString()} records in ${elapsed}s`);