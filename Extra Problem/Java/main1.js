
const crypto = require('crypto');

// Custom Semaphore implementation
class Semaphore {
    constructor(count = 1) {
        this.count = count;
        this.queue = [];
    }

    acquire() {
        return new Promise(resolve => {
            if (this.count > 0) {
                this.count--;
                resolve();
            } else {
                this.queue.push(resolve);
            }
        });
    }

    release() {
        if (this.queue.length > 0) {
            const nextResolve = this.queue.shift();
            nextResolve();
        } else {
            this.count++;
        }
    }
}

// Simulating blockchain ledger
let blockchain = [];
const blockchainSemaphore = new Semaphore(1); // Semaphore for blockchain operations

// User roles, authentication, and balances
let users = {
    "farmer_456": { quota: 6000, password: "farmer_pass", role: "farmer", balance: 50, transactions: [] },
    "industry_123": { quota: 10000, password: "industry_pass", role: "industry", balance: 100, transactions: [] },
    "authority_789": { quota: 20000, password: "authority_pass", role: "authority", balance: 500, transactions: [] }
};
const usersSemaphore = new Semaphore(1); // Semaphore for users object

// Water availability and dynamic pricing
let groundwaterAvailability = 500000; // Total liters available
const groundwaterSemaphore = new Semaphore(1); // Semaphore for groundwater availability
const basePrice = 0.02; // Base price per liter
const transactionFee = 1; // Fixed fee per transaction
const miningReward = 5; // Reward per successfully mined block

// Proof-of-work difficulty
const difficulty = 4; // Number of leading zeros required in the hash

// Function to create a block with proof-of-work
async function createBlock(transactionData, previousHash = "0") {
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
async function processTransaction(userId, password, requestedWater, minerId) {
    await usersSemaphore.acquire();
    await groundwaterSemaphore.acquire();

    try {
        if (!authenticateUser(userId, password)) {
            return JSON.stringify({ transaction_status: "denied", reason: "Authentication failed" }, null, 4);
        }

        if (requestedWater > users[userId].balance) {
            return JSON.stringify({ transaction_status: "denied", reason: "Insufficient balance" }, null, 4);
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

        await blockchainSemaphore.acquire();
        try {
            let previousHash = blockchain.length ? blockchain[blockchain.length - 1].block_hash : "0";
            let newBlock = await createBlock(transactionData, previousHash);
            blockchain.push(newBlock);

            // Reward miner
            if (users[minerId]) {
                users[minerId].balance += miningReward;
            }

            users[userId].transactions.push(transactionData);
        } finally {
            blockchainSemaphore.release();
        }

        return JSON.stringify({ transaction_status: "approved", remaining_quota: users[userId].quota, total_cost: totalCost }, null, 4);
    } finally {
        groundwaterSemaphore.release();
        usersSemaphore.release();
    }
}

// Trading water quotas between users
async function tradeWater(sellerId, buyerId, password, tradeWaterAmount, tradePrice) {
    await usersSemaphore.acquire();

    try {
        if (!authenticateUser(sellerId, password)) {
            return JSON.stringify({ transaction_status: "denied", reason: "Authentication failed" }, null, 4);
        }

        if (!users[sellerId] || !users[buyerId]) {
            return JSON.stringify({ transaction_status: "denied", reason: "Invalid user" }, null, 4);
        }

        if (tradePrice < 0) {
            return JSON.stringify({ transaction_status: "denied", reason: "Invalid trade price" }, null, 4);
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

        await blockchainSemaphore.acquire();
        try {
            let previousHash = blockchain.length ? blockchain[blockchain.length - 1].block_hash : "0";
            let newBlock = await createBlock(transactionData, previousHash);
            blockchain.push(newBlock);

            users[sellerId].transactions.push(transactionData);
            users[buyerId].transactions.push(transactionData);
        } finally {
            blockchainSemaphore.release();
        }

        return JSON.stringify({ transaction_status: "approved", trade_details: transactionData }, null, 4);
    } finally {
        usersSemaphore.release();
    }
}

// Multi-authority validation for refilling groundwater
async function refillGroundwater(authorityId, password, refillAmount, secondAuthorityId, secondPassword) {
    await groundwaterSemaphore.acquire();

    try {
        if (!authenticateUser(authorityId, password) || !authenticateUser(secondAuthorityId, secondPassword)) {
            return JSON.stringify({ status: "denied", reason: "Unauthorized action" }, null, 4);
        }

        if (users[authorityId].role !== "authority" || users[secondAuthorityId].role !== "authority") {
            return JSON.stringify({ status: "denied", reason: "Both must be authorities" }, null, 4);
        }

        if (authorityId === secondAuthorityId) {
            return JSON.stringify({ status: "denied", reason: "Both authorities cannot be the same" }, null, 4);
        }

        if (refillAmount <= 0) {
            return JSON.stringify({ status: "denied", reason: "Invalid refill amount" }, null, 4);
        }

        groundwaterAvailability += refillAmount;

        let transactionData = {
            authority_1: authorityId,
            authority_2: secondAuthorityId,
            refill_amount: refillAmount,
            new_groundwater_availability: groundwaterAvailability
        };

        await blockchainSemaphore.acquire();
        try {
            let previousHash = blockchain.length ? blockchain[blockchain.length - 1].block_hash : "0";
            let newBlock = await createBlock(transactionData, previousHash);
            blockchain.push(newBlock);
        } finally {
            blockchainSemaphore.release();
        }

        return JSON.stringify({ status: "approved", new_groundwater_availability: groundwaterAvailability }, null, 4);
    } finally {
        groundwaterSemaphore.release();
    }
}

// Verify blockchain integrity
async function verifyBlockchain() {
    await blockchainSemaphore.acquire();

    try {
        for (let i = 1; i < blockchain.length; i++) {
            if (blockchain[i].previous_hash !== blockchain[i - 1].block_hash) {
                return JSON.stringify({ status: "Blockchain tampered!" }, null, 4);
            }
        }
        return JSON.stringify({ status: "Blockchain is secure" }, null, 4);
    } finally {
        blockchainSemaphore.release();
    }
}

// Simulating transactions
(async () => {
    console.log(await processTransaction("farmer_456", "farmer_pass", 1000, "industry_123"));
    console.log(await tradeWater("industry_123", "farmer_456", "industry_pass", 500, 0.03));
    console.log(await refillGroundwater("authority_789", "authority_pass", 100000, "authority_789", "authority_pass"));
    console.log(await verifyBlockchain());
})();

module.exports = {authenticateUser, verifyBlockchain,  refillGroundwater, tradeWater, createBlock, processTransaction, calculateDynamicPrice};
// const crypto = require('crypto');
// const { Mutex } = require('async-mutex'); // For thread-safe synchronization

// // Simulating blockchain ledger
// let blockchain = [];
// const blockchainMutex = new Mutex(); // Mutex for blockchain operations

// // User roles, authentication, and balances
// let users = {
//     "farmer_456": { quota: 6000, password: "farmer_pass", role: "farmer", balance: 50, transactions: [] },
//     "industry_123": { quota: 10000, password: "industry_pass", role: "industry", balance: 100, transactions: [] },
//     "authority_789": { quota: 20000, password: "authority_pass", role: "authority", balance: 500, transactions: [] }
// };
// const usersMutex = new Mutex(); // Mutex for users object

// // Water availability and dynamic pricing
// let groundwaterAvailability = 500000; // Total liters available
// const groundwaterMutex = new Mutex(); // Mutex for groundwater availability
// const basePrice = 0.02; // Base price per liter
// const transactionFee = 1; // Fixed fee per transaction
// const miningReward = 5; // Reward per successfully mined block

// // Proof-of-work difficulty
// const difficulty = 4; // Number of leading zeros required in the hash

// // Function to create a block with proof-of-work
// async function createBlock(transactionData, previousHash = "0") {
//     let nonce = 0;
//     while (true) {
//         const block = {
//             timestamp: new Date().toISOString(),
//             transaction: transactionData,
//             previous_hash: previousHash,
//             nonce: nonce
//         };
//         const blockString = JSON.stringify(block, Object.keys(block).sort());
//         const blockHash = crypto.createHash('sha256').update(blockString).digest('hex');

//         if (blockHash.startsWith("0".repeat(difficulty))) {
//             block.block_hash = blockHash;
//             return block;
//         }
//         nonce++;
//     }
// }

// // Function to validate user authentication
// function authenticateUser(userId, password) {
//     return users[userId] && users[userId].password === password;
// }

// // Dynamic pricing system
// function calculateDynamicPrice() {
//     if (groundwaterAvailability < 100000) return basePrice * 2.0;
//     if (groundwaterAvailability < 250000) return basePrice * 1.5;
//     return basePrice;
// }

// // Process water transactions with proof-of-work mechanism
// async function processTransaction(userId, password, requestedWater, minerId) {
//     const releaseUsers = await usersMutex.acquire();
//     const releaseGroundwater = await groundwaterMutex.acquire();

//     try {
//         if (!authenticateUser(userId, password)) {
//             return JSON.stringify({ transaction_status: "denied", reason: "Authentication failed" }, null, 4);
//         }

//         if (requestedWater > users[userId].balance) {
//             return JSON.stringify({ transaction_status: "denied", reason: "Insufficient balance" }, null, 4);
//         }

//         if (requestedWater > users[userId].quota) {
//             return JSON.stringify({ transaction_status: "denied", reason: "Quota exceeded" }, null, 4);
//         }

//         if (requestedWater > groundwaterAvailability) {
//             return JSON.stringify({ transaction_status: "denied", reason: "Not enough groundwater available" }, null, 4);
//         }

//         let pricePerLiter = calculateDynamicPrice();
//         let totalCost = requestedWater * pricePerLiter;

//         if (users[userId].balance < totalCost + transactionFee) {
//             return JSON.stringify({ transaction_status: "denied", reason: "Insufficient balance" }, null, 4);
//         }

//         // Deduct balance, quota, and groundwater
//         users[userId].balance -= (totalCost + transactionFee);
//         users[userId].quota -= requestedWater;
//         groundwaterAvailability -= requestedWater;

//         let transactionData = {
//             user_id: userId,
//             requested_water: requestedWater,
//             price_per_liter: pricePerLiter,
//             total_cost: totalCost,
//             remaining_quota: users[userId].quota,
//             transaction_fee: transactionFee
//         };

//         const releaseBlockchain = await blockchainMutex.acquire();
//         try {
//             let previousHash = blockchain.length ? blockchain[blockchain.length - 1].block_hash : "0";
//             let newBlock = await createBlock(transactionData, previousHash);
//             blockchain.push(newBlock);

//             // Reward miner
//             if (users[minerId]) {
//                 users[minerId].balance += miningReward;
//             }

//             users[userId].transactions.push(transactionData);
//         } finally {
//             releaseBlockchain();
//         }

//         return JSON.stringify({ transaction_status: "approved", remaining_quota: users[userId].quota, total_cost: totalCost }, null, 4);
//     } finally {
//         releaseGroundwater();
//         releaseUsers();
//     }
// }

// // Trading water quotas between users
// async function tradeWater(sellerId, buyerId, password, tradeWaterAmount, tradePrice) {
//     const releaseUsers = await usersMutex.acquire();

//     try {
//         if (!authenticateUser(sellerId, password)) {
//             return JSON.stringify({ transaction_status: "denied", reason: "Authentication failed" }, null, 4);
//         }

//         if (!users[sellerId] || !users[buyerId]) {
//             return JSON.stringify({ transaction_status: "denied", reason: "Invalid user" }, null, 4);
//         }

//         if (tradePrice < 0) {
//             return JSON.stringify({ transaction_status: "denied", reason: "Invalid trade price" }, null, 4);
//         }

//         if (users[sellerId].quota < tradeWaterAmount) {
//             return JSON.stringify({ transaction_status: "denied", reason: "Not enough quota to trade" }, null, 4);
//         }

//         let totalTradeCost = tradeWaterAmount * tradePrice;
//         if (users[buyerId].balance < totalTradeCost) {
//             return JSON.stringify({ transaction_status: "denied", reason: "Buyer has insufficient balance" }, null, 4);
//         }

//         // Update quotas and balances
//         users[sellerId].quota -= tradeWaterAmount;
//         users[buyerId].quota += tradeWaterAmount;
//         users[sellerId].balance += totalTradeCost;
//         users[buyerId].balance -= totalTradeCost;

//         let transactionData = {
//             seller: sellerId,
//             buyer: buyerId,
//             traded_water: tradeWaterAmount,
//             trade_price: tradePrice,
//             seller_remaining_quota: users[sellerId].quota,
//             buyer_new_quota: users[buyerId].quota
//         };

//         const releaseBlockchain = await blockchainMutex.acquire();
//         try {
//             let previousHash = blockchain.length ? blockchain[blockchain.length - 1].block_hash : "0";
//             let newBlock = await createBlock(transactionData, previousHash);
//             blockchain.push(newBlock);

//             users[sellerId].transactions.push(transactionData);
//             users[buyerId].transactions.push(transactionData);
//         } finally {
//             releaseBlockchain();
//         }

//         return JSON.stringify({ transaction_status: "approved", trade_details: transactionData }, null, 4);
//     } finally {
//         releaseUsers();
//     }
// }

// // Multi-authority validation for refilling groundwater
// async function refillGroundwater(authorityId, password, refillAmount, secondAuthorityId, secondPassword) {
//     const releaseGroundwater = await groundwaterMutex.acquire();

//     try {
//         if (!authenticateUser(authorityId, password) || !authenticateUser(secondAuthorityId, secondPassword)) {
//             return JSON.stringify({ status: "denied", reason: "Unauthorized action" }, null, 4);
//         }

//         if (users[authorityId].role !== "authority" || users[secondAuthorityId].role !== "authority") {
//             return JSON.stringify({ status: "denied", reason: "Both must be authorities" }, null, 4);
//         }

//         if (authorityId === secondAuthorityId) {
//             return JSON.stringify({ status: "denied", reason: "Both authorities cannot be the same" }, null, 4);
//         }

//         if (refillAmount <= 0) {
//             return JSON.stringify({ status: "denied", reason: "Invalid refill amount" }, null, 4);
//         }

//         groundwaterAvailability += refillAmount;

//         let transactionData = {
//             authority_1: authorityId,
//             authority_2: secondAuthorityId,
//             refill_amount: refillAmount,
//             new_groundwater_availability: groundwaterAvailability
//         };

//         const releaseBlockchain = await blockchainMutex.acquire();
//         try {
//             let previousHash = blockchain.length ? blockchain[blockchain.length - 1].block_hash : "0";
//             let newBlock = await createBlock(transactionData, previousHash);
//             blockchain.push(newBlock);
//         } finally {
//             releaseBlockchain();
//         }

//         return JSON.stringify({ status: "approved", new_groundwater_availability: groundwaterAvailability }, null, 4);
//     } finally {
//         releaseGroundwater();
//     }
// }

// // Verify blockchain integrity
// async function verifyBlockchain() {
//     const releaseBlockchain = await blockchainMutex.acquire();

//     try {
//         for (let i = 1; i < blockchain.length; i++) {
//             if (blockchain[i].previous_hash !== blockchain[i - 1].block_hash) {
//                 return JSON.stringify({ status: "Blockchain tampered!" }, null, 4);
//             }
//         }
//         return JSON.stringify({ status: "Blockchain is secure" }, null, 4);
//     } finally {
//         releaseBlockchain();
//     }
// }

// // Simulating transactions
// (async () => {
//     console.log(await processTransaction("farmer_456", "farmer_pass", 1000, "industry_123"));
//     console.log(await tradeWater("industry_123", "farmer_456", "industry_pass", 500, 0.03));
//     console.log(await refillGroundwater("authority_789", "authority_pass", 100000, "authority_789", "authority_pass"));
//     console.log(await verifyBlockchain());
// })();


// module.exports = {authenticateUser, verifyBlockchain,  refillGroundwater, tradeWater, createBlock, processTransaction, calculateDynamicPrice}

// const crypto = require("crypto");

// class Block {
//     constructor(index, timestamp, data, previousHash = "", validators = []) {
//         this.index = index;
//         this.timestamp = timestamp;
//         this.data = data;
//         this.previousHash = previousHash;
//         this.validators = validators;
//         this.nonce = 0;
//         this.energyConsumption = 0;
//         this.hash = this.calculateHash();
//     }

//     calculateHash() {
//         return crypto.createHash("sha256").update(
//             this.index + this.timestamp + JSON.stringify(this.data) +
//             this.previousHash + this.validators.join("") + this.nonce + this.energyConsumption
//         ).digest("hex");
//     }

//     mineBlock(difficulty) {
//         const start = Date.now();
//         while (this.hash.substring(0, difficulty) !== "0".repeat(difficulty)) {
//             this.nonce++;
//             this.hash = this.calculateHash();
//         }
//         this.energyConsumption = (Date.now() - start) * 0.05; // Energy cost simulated in kWh
//     }
// }

// class Blockchain {
//     constructor() {
//         this.validators = { "Validator1": 100, "Validator2": 100, "Validator3": 100 };
//         this.chain = [this.createGenesisBlock()];
//         this.reputationScores = {};
//         this.incidentHistory = [];
//         this.environmentalImpact = {};
//         this.difficulty = 4;
//         this.insurance = { "OilCorp": 0.5, "EcoOil": 0.6, "GreenEnergy": 0.4 };
//         this.predictedRisk = {};
//         this.ecoCredits = {};
//         this.lock = false; // Concurrency control
//     }

//     createGenesisBlock() {
//         return new Block(0, Date.now(), { message: "Genesis Block" }, "0", Object.keys(this.validators));
//     }

//     getLatestBlock() {
//         return this.chain[this.chain.length - 1];
//     }

//     getReputation(company) {
//         return this.reputationScores[company] || 100;
//     }

//     updateReputation(company, severity) {
//         if (!this.reputationScores[company]) this.reputationScores[company] = 100;
//         const penalties = { high: 30, medium: 15, low: 7 };
//         this.reputationScores[company] -= penalties[severity] || 0;
//         if (this.reputationScores[company] < 0) this.reputationScores[company] = 0;
//         // Recovery mechanism
//         this.reputationScores[company] = Math.min(this.reputationScores[company] + 1, 100);
//     }

//     updateEnvironmentalImpact(location, severity) {
//         if (!this.environmentalImpact[location]) this.environmentalImpact[location] = 0;
//         const impactScores = { high: 50, medium: 25, low: 10 };
//         this.environmentalImpact[location] += impactScores[severity];
//         // Mitigation mechanism
//         this.environmentalImpact[location] = Math.max(this.environmentalImpact[location] - 5, 0);
//     }

//     adjustDifficulty() {
//         let recentSpills = this.incidentHistory.length;
//         if (recentSpills > 3) {
//             this.difficulty = Math.min(this.difficulty + 1, 6);
//         } else if (recentSpills === 0) {
//             this.difficulty = Math.max(this.difficulty - 1, 3);
//         }
//     }

//     adjustInsuranceRates(company) {
//         let incidentCount = this.incidentHistory.filter(event => event.responsible_party === company).length;
//         if (this.reputationScores[company] < 50 || incidentCount > 2) {
//             this.insurance[company] = Math.min(this.insurance[company] + 0.1, 1.0);
//         } else {
//             this.insurance[company] = Math.max(this.insurance[company] - 0.05, 0.3);
//         }
//     }

//     predictSpillRisk(location) {
//         if (!this.predictedRisk[location]) {
//             this.predictedRisk[location] = Math.random() * 100;
//         }
//         return this.predictedRisk[location] > 70 ? "High Risk" : "Low Risk";
//     }

//     addBlock(newBlock) {
//         while (this.lock) {} // Wait for lock to be released
//         this.lock = true; // Acquire lock
//         newBlock.validators = this.selectValidators();
//         this.adjustDifficulty();
//         newBlock.mineBlock(this.difficulty);
//         this.chain.push(newBlock);
//         this.lock = false; // Release lock
//     }

//     selectValidators() {
//         // Consider reputation and stake for validator selection
//         return Object.keys(this.validators)
//             .sort((a, b) => this.validators[b] - this.validators[a])
//             .slice(0, 3);
//     }

//     earnEcoCredits(company, amount) {
//         if (!this.ecoCredits[company]) this.ecoCredits[company] = 0;
//         // Prevent fraudulent earning
//         if (amount > 0) {
//             this.ecoCredits[company] += amount;
//         }
//     }
// }

// class SmartContract {
//     static calculatePenalty(event, blockchain) {
//         let basePenalty = { high: 6_000_000, medium: 3_000_000, low: 750_000 }[event.severity] || 200_000;
//         let reputation = blockchain.getReputation(event.responsible_party);
//         let previousIncidents = blockchain.incidentHistory.filter(inc => inc.responsible_party === event.responsible_party).length;

//         // Consider repeated offenses over long durations
//         let penalty = Math.round(basePenalty * (1 + previousIncidents * 0.3) * ((100 - reputation) / 100 + 1.5));

//         let insuranceCoverage = blockchain.insurance[event.responsible_party] || 0;
//         return Math.round(penalty * (1 - insuranceCoverage));
//     }
// }

// class EmergencyResourceManager {
//     static allocateResources(severity) {
//         let availableShips = ["RescueShip1", "RescueShip2", "RescueShip3"];
//         let availableEquipment = ["Booms", "Skimmers", "Dispersants"];
//         let selectedShip = availableShips[Math.floor(Math.random() * availableShips.length)];
//         let selectedEquipment = availableEquipment.slice(0, severity === "high" ? 3 : severity === "medium" ? 2 : 1);
//         return { ship: selectedShip, equipment: selectedEquipment };
//     }
// }

// class OilSpillToken {
//     constructor() {
//         this.balances = {};
//         this.lock = false; // Concurrency control
//     }

//     credit(company, amount) {
//         while (this.lock) {} // Wait for lock to be released
//         this.lock = true; // Acquire lock
//         if (!this.balances[company]) this.balances[company] = 0;
//         this.balances[company] += amount;
//         this.lock = false; // Release lock
//     }

//     debit(company, amount) {
//         while (this.lock) {} // Wait for lock to be released
//         this.lock = true; // Acquire lock
//         if (this.balances[company] >= amount) {
//             this.balances[company] -= amount;
//             this.lock = false; // Release lock
//             return true;
//         }
//         this.lock = false; // Release lock
//         return false;
//     }
// }

// const oilSpillBlockchain = new Blockchain();
// const oilToken = new OilSpillToken();

// function handleOilSpill(event) {
//     console.log(`Analyzing spill at ${event.location}... Predicted Risk: ${oilSpillBlockchain.predictSpillRisk(event.location)}`);

//     let penalty = SmartContract.calculatePenalty(event, oilSpillBlockchain);
//     let resources = EmergencyResourceManager.allocateResources(event.severity);

//     if (oilToken.debit(event.responsible_party, penalty)) {
//         console.log(`${event.responsible_party} paid penalty of $${penalty} using Oil Spill Tokens.`);
//     } else {
//         console.log(`${event.responsible_party} unable to pay penalty. Legal action may follow.`);
//     }

//     oilSpillBlockchain.updateReputation(event.responsible_party, event.severity);
//     oilSpillBlockchain.adjustInsuranceRates(event.responsible_party);
//     oilSpillBlockchain.incidentHistory.push(event);

//     let newBlock = new Block(oilSpillBlockchain.chain.length, Date.now(), {
//         event_id: event.event_id,
//         location: event.location,
//         severity: event.severity,
//         responsible_party: event.responsible_party,
//         penalty: penalty,
//         resources_allocated: resources
//     });

//     oilSpillBlockchain.addBlock(newBlock);
//     console.log("New block added:", newBlock);
// }

// // Simulated events
// const spillEvents = [
//     { event_id: "spill_2026_001", location: "Gulf of Mexico", severity: "high", responsible_party: "OilCorp" },
//     { event_id: "spill_2026_002", location: "North Sea", severity: "medium", responsible_party: "EcoOil" }
// ];

// spillEvents.forEach(event => handleOilSpill(event));

// console.log("Updated Blockchain:", JSON.stringify(oilSpillBlockchain.chain, null, 4));

// module.exports = {handleOilSpill, OilSpillToken , EmergencyResourceManager, SmartContract, Blockchain, Block}