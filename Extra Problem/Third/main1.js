const crypto = require("crypto");

class Block {
    constructor(index, previousHash, timestamp, data, hash, nonce, difficulty) {
        this.index = index;
        this.previousHash = previousHash;
        this.timestamp = timestamp;
        this.data = data;
        this.hash = hash;
        this.nonce = nonce;
        this.difficulty = difficulty;
    }
}

class Blockchain {
    constructor() {
        this.chain = [this.createGenesisBlock()];
        this.verifiedContent = new Map(); // Using Map for better performance
        this.nodeNetwork = new Set(); // Simulated decentralized nodes
        this.difficulty = 2; // Adaptive difficulty system
        this.lock = false; // Simple lock for concurrency control
    }

    createGenesisBlock() {
        const timestamp = Date.now();
        const data = "Genesis Block";
        const hash = this.calculateHash(0, "0", timestamp, data, 0);
        return new Block(0, "0", timestamp, data, hash, 0, this.difficulty);
    }

    calculateHash(index, previousHash, timestamp, data, nonce) {
        return crypto.createHash("sha256")
            .update(index + previousHash + timestamp + JSON.stringify(data) + nonce)
            .digest("hex");
    }

    async mineBlock(index, previousHash, timestamp, data, difficulty) {
        let nonce = 0;
        const startTime = process.hrtime.bigint(); // More precise timing
        let hash = this.calculateHash(index, previousHash, timestamp, data, nonce);
        let maxTries = 10 ** 6; // Limit number of attempts

        while (!hash.startsWith("0".repeat(difficulty)) && maxTries > 0) {
            nonce++;
            hash = this.calculateHash(index, previousHash, timestamp, data, nonce);
            maxTries--;
        }

        if (maxTries === 0) {
            console.log("Mining took too long. Block rejected.");
            return null;
        }

        const endTime = process.hrtime.bigint();
        const miningTime = Number(endTime - startTime) / 1e9; // Time in seconds

        // Adjust difficulty based on mining time
        if (miningTime < 2) this.difficulty++;
        if (miningTime > 6 && this.difficulty > 1) this.difficulty--;

        return new Block(index, previousHash, timestamp, data, hash, nonce, difficulty);
    }

    async addBlock(data) {
        while (this.lock) {
            await new Promise(resolve => setTimeout(resolve, 10)); // Simple lock mechanism
        }
        this.lock = true;

        try {
            const lastBlock = this.chain[this.chain.length - 1];
            const index = lastBlock.index + 1;
            const timestamp = Date.now();

            // Assign variable difficulty for different transaction types
            const difficulty = data.priority ? this.difficulty + 2 : this.difficulty;

            let newBlock = await this.mineBlock(index, lastBlock.hash, timestamp, data, difficulty);
            if (newBlock) {
                this.chain.push(newBlock);
                console.log("Block added successfully.");
            } else {
                console.log("Block mining failed. Not adding to the chain.");
            }
        } finally {
            this.lock = false;
        }
    }

    verifyContent(contentHash) {
        return this.verifiedContent.has(contentHash.toLowerCase()) ? "Verified" : "Fake / Unverified";
    }

    async registerOriginalContent(mediaHash) {
        this.verifiedContent.set(mediaHash.toLowerCase(), true);
        await this.addBlock({ mediaHash, verified: true, priority: true });
    }

    isChainValid() {
        for (let i = 1; i < this.chain.length; i++) {
            const prevBlock = this.chain[i - 1];
            const currentBlock = this.chain[i];

            if (currentBlock.timestamp <= prevBlock.timestamp) {
                return false;
            }

            if (currentBlock.hash !== this.calculateHash(currentBlock.index, currentBlock.previousHash, currentBlock.timestamp, currentBlock.data, currentBlock.nonce)) {
                return false;
            }

            if (!currentBlock.hash.startsWith("0".repeat(currentBlock.difficulty))) {
                return false;
            }

            if (currentBlock.previousHash !== prevBlock.hash) {
                return false;
            }
        }
        return true;
    }

    async repairChain() {
        console.log("\nBlockchain compromised! Attempting self-repair...");
        for (let i = 1; i < this.chain.length; i++) {
            const prevBlock = this.chain[i - 1];
            let currentBlock = this.chain[i];

            if (currentBlock.previousHash !== prevBlock.hash) {
                currentBlock.previousHash = prevBlock.hash;
                currentBlock = await this.mineBlock(currentBlock.index, currentBlock.previousHash, currentBlock.timestamp, currentBlock.data, currentBlock.difficulty);
                this.chain[i] = currentBlock;
            }
        }
        console.log("Blockchain successfully repaired.");
    }

    addNode(nodeId) {
        this.nodeNetwork.add(nodeId);
    }

    async simulateConsensus() {
        console.log("\nSimulating Decentralized Consensus...");
        if (!this.isChainValid()) {
            console.log("Chain invalid, repairing...");
            await this.repairChain();
        } else {
            console.log("Blockchain is valid. No repair needed.");
        }
    }
}

// Simulated AI Fraud Detection
function fraudDetectionAI(content) {
    const score = crypto.randomInt(1, 100);
    return score > 75 ? "High Fraud Risk" : "Low Fraud Risk";
}

function hashMedia(content) {
    return crypto.createHash("sha256").update(content).digest("hex");
}

async function processMedia(content) {
    const mediaHash = hashMedia(content);
    console.log("\nProcessing media...");
    console.log("Media Hash:", mediaHash);

    if (!blockchain.isChainValid()) {
        await blockchain.repairChain();
    }

    if (blockchain.verifyContent(mediaHash) === "Verified") {
        console.log("Content already verified.");
    } else {
        const fraudRisk = fraudDetectionAI(content);
        console.log("AI Fraud Risk Analysis:", fraudRisk);
        if (fraudRisk.includes("High Fraud")) {
            console.log("Fraudulent content detected, cannot register.");
        } else {
            console.log("Registering new content...");
            await blockchain.registerOriginalContent(mediaHash);
        }
    }
}

// Recursive Parallel Processing Simulation
async function simulateParallelProcessing(contents, index = 0) {
    if (index >= contents.length) return;
    
    await processMedia(contents[index]);
    await simulateParallelProcessing(contents, index + 1);
}

// Smart Contract Execution
async function executeSmartContract(contract) {
    console.log("\n⚖ Executing Smart Contract...");

    if (await contract.condition()) {
        console.log("Contract Executed Successfully:", contract.action());
    } else {
        console.log("Contract Conditions Not Met.");
    }
}

// Example Smart Contracts
const contract1 = {
    condition: async () => blockchain.chain.length > 3,
    action: () => "Release funds"
};

const contract2 = {
    condition: async () => blockchain.nodeNetwork.size > 2,
    action: () => "Activate emergency protocol"
};

// Initialize Blockchain
const blockchain = new Blockchain();
blockchain.addNode("Node_1");
blockchain.addNode("Node_2");

// Simulated Parallel Processing
const contents = [
    "Breaking News: Authentic research discovered.",
    "Exclusive: AI-generated fake celebrity interview."
];

(async () => {
    await simulateParallelProcessing(contents);
    await executeSmartContract(contract1);
    await executeSmartContract(contract2);
})();


module.exports = {executeSmartContract, simulateParallelProcessing, processMedia, fraudDetectionAI, hashMedia,Blockchain,Block}