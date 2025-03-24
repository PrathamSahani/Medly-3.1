// Ground Water Management System

const crypto = require('crypto');

// Simulating blockchain ledger
let blockchain = [];

// User roles, authentication, and balances
let users = {
    "farmer_456": { quota: 6000, password: "farmer_pass", role: "farmer", balance: 50, transactions: [] },
    "industry_123": { quota: 10000, password: "industry_pass", role: "industry", balance: 100, transactions: [] },
    "authority_789": { quota: 20000, password: "authority_pass", role: "authority", balance: 500, transactions: [] }
};

// Water availability and dynamic pricing
let groundwaterAvailability = 500000; // Total liters available
const basePrice = 0.02; // Base price per liter
const transactionFee = 1; // Fixed fee per transaction
const miningReward = 5; // Reward per successfully mined block

// Proof-of-work difficulty
const difficulty = 4; // Number of leading zeros required in the hash

// Function to create a block with proof-of-work
function createBlock(transactionData, previousHash = "0") {
    let nonce = 0;
    while (true) {
        const block = {
            timestamp: new Date().toISOString(),
            transaction: transactionData,
            previous_hash: previousHash,
            nonce: nonce
        };
        const blockString = JSON.stringify(block, Object.keys(block).sort());
        const blockHash = crypto.createHash('sha256').update(blockString).digest('hex');

        if (blockHash.startsWith("0".repeat(difficulty))) {
            block.block_hash = blockHash;
            return block;
        }
        nonce++;
    }
}

// Function to validate user authentication
function authenticateUser(userId, password) {
    return users[userId] && users[userId].password === password;
}

// Dynamic pricing system
function calculateDynamicPrice() {
    if (groundwaterAvailability < 100000) return basePrice * 2.0;
    if (groundwaterAvailability < 250000) return basePrice * 1.5;
    return basePrice;
}

// Process water transactions with proof-of-work mechanism
function processTransaction(userId, password, requestedWater, minerId) {
    if (!authenticateUser(userId, password)) {
        return JSON.stringify({ transaction_status: "denied", reason: "Authentication failed" }, null, 4);
    }

    if (requestedWater > users[userId].quota) {
        return JSON.stringify({ transaction_status: "denied", reason: "Quota exceeded" }, null, 4);
    }

    if (requestedWater > groundwaterAvailability) {
        return JSON.stringify({ transaction_status: "denied", reason: "Not enough groundwater available" }, null, 4);
    }

    let pricePerLiter = calculateDynamicPrice();
    let totalCost = requestedWater * pricePerLiter;

    if (users[userId].balance < totalCost + transactionFee) {
        return JSON.stringify({ transaction_status: "denied", reason: "Insufficient balance" }, null, 4);
    }

    // Deduct balance, quota, and groundwater
    users[userId].balance -= (totalCost + transactionFee);
    users[userId].quota -= requestedWater;
    groundwaterAvailability -= requestedWater;

    let transactionData = {
        user_id: userId,
        requested_water: requestedWater,
        price_per_liter: pricePerLiter,
        total_cost: totalCost,
        remaining_quota: users[userId].quota,
        transaction_fee: transactionFee
    };

    let previousHash = blockchain.length ? blockchain[blockchain.length - 1].block_hash : "0";
    let newBlock = createBlock(transactionData, previousHash);
    blockchain.push(newBlock);

    // Reward miner
    if (users[minerId]) {
        users[minerId].balance += miningReward;
    }

    users[userId].transactions.push(transactionData);

    return JSON.stringify({ transaction_status: "approved", remaining_quota: users[userId].quota, total_cost: totalCost }, null, 4);
}

// Trading water quotas between users
function tradeWater(sellerId, buyerId, password, tradeWaterAmount, tradePrice) {
    if (!authenticateUser(sellerId, password)) {
        return JSON.stringify({ transaction_status: "denied", reason: "Authentication failed" }, null, 4);
    }

    if (!users[sellerId] || !users[buyerId]) {
        return JSON.stringify({ transaction_status: "denied", reason: "Invalid user" }, null, 4);
    }

    if (users[sellerId].quota < tradeWaterAmount) {
        return JSON.stringify({ transaction_status: "denied", reason: "Not enough quota to trade" }, null, 4);
    }

    let totalTradeCost = tradeWaterAmount * tradePrice;
    if (users[buyerId].balance < totalTradeCost) {
        return JSON.stringify({ transaction_status: "denied", reason: "Buyer has insufficient balance" }, null, 4);
    }

    // Update quotas and balances
    users[sellerId].quota -= tradeWaterAmount;
    users[buyerId].quota += tradeWaterAmount;
    users[sellerId].balance += totalTradeCost;
    users[buyerId].balance -= totalTradeCost;

    let transactionData = {
        seller: sellerId,
        buyer: buyerId,
        traded_water: tradeWaterAmount,
        trade_price: tradePrice,
        seller_remaining_quota: users[sellerId].quota,
        buyer_new_quota: users[buyerId].quota
    };

    let previousHash = blockchain.length ? blockchain[blockchain.length - 1].block_hash : "0";
    let newBlock = createBlock(transactionData, previousHash);
    blockchain.push(newBlock);

    users[sellerId].transactions.push(transactionData);
    users[buyerId].transactions.push(transactionData);

    return JSON.stringify({ transaction_status: "approved", trade_details: transactionData }, null, 4);
}

// Multi-authority validation for refilling groundwater
function refillGroundwater(authorityId, password, refillAmount, secondAuthorityId, secondPassword) {
    if (!authenticateUser(authorityId, password) || !authenticateUser(secondAuthorityId, secondPassword)) {
        return JSON.stringify({ status: "denied", reason: "Unauthorized action" }, null, 4);
    }

    if (users[authorityId].role !== "authority" || users[secondAuthorityId].role !== "authority") {
        return JSON.stringify({ status: "denied", reason: "Both must be authorities" }, null, 4);
    }

    groundwaterAvailability += refillAmount;

    let transactionData = {
        authority_1: authorityId,
        authority_2: secondAuthorityId,
        refill_amount: refillAmount,
        new_groundwater_availability: groundwaterAvailability
    };

    let previousHash = blockchain.length ? blockchain[blockchain.length - 1].block_hash : "0";
    let newBlock = createBlock(transactionData, previousHash);
    blockchain.push(newBlock);

    return JSON.stringify({ status: "approved", new_groundwater_availability: groundwaterAvailability }, null, 4);
}

// Verify blockchain integrity
function verifyBlockchain() {
    for (let i = 1; i < blockchain.length; i++) {
        if (blockchain[i].previous_hash !== blockchain[i - 1].block_hash) {
            return JSON.stringify({ status: "Blockchain tampered!" }, null, 4);
        }
    }
    return JSON.stringify({ status: "Blockchain is secure" }, null, 4);
}

// Simulating transactions
console.log(processTransaction("farmer_456", "farmer_pass", 1000, "industry_123"));
console.log(tradeWater("industry_123", "farmer_456", "industry_pass", 500, 0.03));
console.log(refillGroundwater("authority_789", "authority_pass", 100000, "authority_789", "authority_pass"));
console.log(verifyBlockchain());
