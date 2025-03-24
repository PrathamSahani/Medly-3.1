// 4. Blockchain-Powered Deepfake Detection & Digital Content Verification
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
        this.verifiedContent = {};
        this.nodeNetwork = new Set(); // Simulated decentralized nodes
        this.difficulty = 2; // Adaptive difficulty system
    }

    createGenesisBlock() {
        return new Block(0, "0", Date.now(), "Genesis Block", this.calculateHash(0, "0", Date.now(), "Genesis Block", 0), 0, this.difficulty);
    }

    calculateHash(index, previousHash, timestamp, data, nonce) {
        return crypto.createHash("sha256") // Faster than sha512
            .update(index + previousHash + timestamp + JSON.stringify(data) + nonce)
            .digest("hex");
    }

    mineBlock(index, previousHash, timestamp, data, difficulty) {
        let nonce = 0;
        let startTime = Date.now();
        let hash = this.calculateHash(index, previousHash, timestamp, data, nonce);
        let maxTries = 10 ** 6; // Limit number of attempts
        while (!hash.startsWith("0".repeat(difficulty)) && maxTries--) {
            nonce++;
            hash = this.calculateHash(index, previousHash, timestamp, data, nonce);
        }
        if (maxTries <= 0) {
            console.log("Mining took too long. Block rejected.");
            return null;
        }
    

        let endTime = Date.now();
        let miningTime = (endTime - startTime) / 1000; // Time in seconds

        // Adjust difficulty based on mining time
        if (miningTime < 2) this.difficulty++;
        if (miningTime > 6 && this.difficulty > 1) this.difficulty--;

        return new Block(index, previousHash, timestamp, data, hash, nonce, difficulty);
    }

    addBlock(data) {
        const lastBlock = this.chain[this.chain.length - 1];
        const index = lastBlock.index + 1;
        const timestamp = Date.now();

        // Assign variable difficulty for different transaction types
        const difficulty = data.priority ? this.difficulty + 2 : this.difficulty;

        let newBlock = this.mineBlock(index, lastBlock.hash, timestamp, data, difficulty);
        if (newBlock) {
            this.chain.push(newBlock);
        } else {
            console.log("Block mining failed. Not adding to the chain.");
        }
            }

    verifyContent(contentHash) {
        return this.verifiedContent[contentHash] ? "Verified" : "Fake / Unverified";
    }

    registerOriginalContent(mediaHash) {
        this.verifiedContent[mediaHash] = true;
        this.addBlock({ mediaHash, verified: true, priority: true });
    }

    isChainValid() {
        for (let i = 1; i < this.chain.length; i++) {
            const prevBlock = this.chain[i - 1];
            const currentBlock = this.chain[i];

            if (currentBlock.hash !== this.calculateHash(currentBlock.index, currentBlock.previousHash, currentBlock.timestamp, currentBlock.data, currentBlock.nonce)) {
                return false;
            }

            if (currentBlock.previousHash !== prevBlock.hash) {
                return false;
            }
        }
        return true;
    }

    repairChain() {
        console.log("\nBlockchain compromised! Attempting self-repair...");
        for (let i = 1; i < this.chain.length; i++) {
            const prevBlock = this.chain[i - 1];
            const currentBlock = this.chain[i];

            // If previous hash doesn't match, recalculate block
            if (currentBlock.previousHash !== prevBlock.hash) {
                currentBlock.previousHash = prevBlock.hash;
                currentBlock = this.mineBlock(currentBlock.index, currentBlock.previousHash, currentBlock.timestamp, currentBlock.data, currentBlock.difficulty);
                this.chain[i] = currentBlock;
            }
        }
        console.log("Blockchain successfully repaired.");
    }

    addNode(nodeId) {
        this.nodeNetwork.add(nodeId);
    }

    simulateConsensus() {
        console.log("\nSimulating Decentralized Consensus...");
        if (!this.isChainValid()) {
            console.log("Chain invalid, repairing...");
            this.repairChain();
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
    return crypto.createHash("sha512").update(content).digest("hex");
}

function processMedia(content) {
    const mediaHash = hashMedia(content);
    console.log("\nProcessing media...");
    console.log("Media Hash:", mediaHash);

    if (!blockchain.isChainValid()) {
        blockchain.repairChain();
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
            blockchain.registerOriginalContent(mediaHash);
        }
    }
}

// Recursive Parallel Processing Simulation
function simulateParallelProcessing(contents, index = 0) {
    if (index >= contents.length) return;
    
    setImmediate(() => {
        processMedia(contents[index]);
        simulateParallelProcessing(contents, index + 1);
    });
}

// Smart Contract Execution
function executeSmartContract(contract) {
    console.log("\n⚖ Executing Smart Contract...");

    if (contract.condition()) {
        console.log("Contract Executed Successfully:", contract.action());
    } else {
        console.log("Contract Conditions Not Met.");
    }
}

// Example Smart Contracts
const contract1 = {
    condition: () => blockchain.chain.length > 3,
    action: () => "Release funds"
};

const contract2 = {
    condition: () => blockchain.nodeNetwork.size > 2,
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

simulateParallelProcessing(contents);

module.exports = {executeSmartContract, simulateParallelProcessing, processMedia, fraudDetectionAI, hashMedia,Blockchain,Block}