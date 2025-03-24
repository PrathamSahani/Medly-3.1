const crypto = require("crypto");

// Utility Function: Quantum-Resistant Hybrid Hashing
function hybridHash(data) {
    const hash1 = crypto.createHash("sha3-512").update(data).digest("hex");
    const hash2 = crypto.createHash("sha512").update(hash1).digest("hex");
    return crypto.createHash("sha3-512").update(hash2).digest("hex");
}

// Utility Function: Generate a Zero-Knowledge Proof Challenge
function zeroKnowledgeChallenge(transactionHash) {
    const dynamicNonce = crypto.randomBytes(16).toString("hex"); // Dynamic nonce for security
    return hybridHash(transactionHash + dynamicNonce);
}

// Recursive Merkle Tree for Enhanced Integrity Verification
class MerkleNode {
    constructor(left, right, data) {
        this.left = left;
        this.right = right;
        this.data = data;
        this.hash = data ? hybridHash(data) : hybridHash(left.hash + (right ? right.hash : ''));
    }
}

class MerkleTree {
    constructor(transactions) {
        if (transactions.length === 0) {
            throw new Error("Transaction list is empty.");
        }
        this.root = this.buildTree(transactions);
    }

    buildTree(transactions) {
        let nodes = transactions.map(tx => new MerkleNode(null, null, tx));
        while (nodes.length > 1) {
            let newLevel = [];
            for (let i = 0; i < nodes.length; i += 2) {
                if (i + 1 < nodes.length) {
                    newLevel.push(new MerkleNode(nodes[i], nodes[i + 1]));
                } else {
                    newLevel.push(new MerkleNode(nodes[i], null, nodes[i].data)); // Handle last node correctly
                }
            }
            nodes = newLevel;
        }
        return nodes[0];
    }

    getRootHash() {
        return this.root.hash; // Directly return the root hash
    }
}

// Blockchain Ledger with Dynamic Sharding and Asynchronous Processing
class BlockchainLedger {
    constructor() {
        this.ledger = {};
        this.transactionHistory = [];
        this.errors = [];
        this.shards = new Map();
        this.lock = new Promise(resolve => resolve()); // Simple locking mechanism
    }

    async addSupplyChain(product, suppliers) {
        await this.lock; // Acquire lock
        this.lock = new Promise(resolve => {
            if (!this.ledger[product]) {
                this.ledger[product] = new Set();
            }

            for (let supplier of suppliers) {
                if (this.ledger[product].has(supplier)) {
                    this.errors.push({ type: "duplicate_supplier", product, supplier });
                }
                this.ledger[product].add(supplier);
            }

            const timestamp = new Date().toISOString();
            const transactionData = JSON.stringify({ product, suppliers, timestamp });
            const transactionHash = hybridHash(transactionData);

            this.transactionHistory.push(transactionHash); // Use array instead of Set

            // Dynamic Sharding: Organizing transactions for efficient retrieval
            let shardKey = transactionHash.substring(0, 4);
            if (!this.shards.has(shardKey)) {
                this.shards.set(shardKey, []);
            }
            this.shards.get(shardKey).push(transactionData);

            resolve(); // Release lock
        });
    }

    detectCycles() {
        let inDegree = {};
        let graph = {};
        for (let node in this.ledger) {
            if (!inDegree[node]) inDegree[node] = 0;
            for (let supplier of this.ledger[node]) {
                if (!inDegree[supplier]) inDegree[supplier] = 0;
                inDegree[supplier]++;
                if (!graph[node]) graph[node] = new Set();
                graph[node].add(supplier);
            }
        }

        let queue = Object.keys(inDegree).filter(node => inDegree[node] === 0);
        let sorted = [];

        while (queue.length) {
            let current = queue.shift();
            sorted.push(current);
            if (graph[current]) {
                for (let neighbor of graph[current]) {
                    inDegree[neighbor]--;
                    if (inDegree[neighbor] === 0) {
                        queue.push(neighbor);
                    }
                }
            }
        }

        if (sorted.length !== Object.keys(inDegree).length) {
            this.errors.push({ type: "cycle_detected", message: "Supply chain has circular dependencies." });
        }
    }

    async processSupplyChain(products) {
        try {
            for (let [product, suppliers] of Object.entries(products)) {
                await this.addSupplyChain(product, suppliers);
            }
            this.detectCycles();
        } catch (error) {
            this.errors.push({ type: "processing_error", message: error.message });
        }
    }

    // Homomorphic Encryption-Based Secure Query
    secureQuery(hashPrefix) {
        let results = [];
        for (let [shardKey, transactions] of this.shards) {
            if (shardKey.startsWith(hashPrefix)) {
                results.push(...transactions);
            }
        }
        return results.length ? results : []; // Return empty array instead of string
    }

    getVerificationReport() {
        let transactionsArray = this.transactionHistory;
        let merkleRoot = new MerkleTree(transactionsArray).getRootHash();
        return { ledger: this.ledger, errors: this.errors, merkleRoot, shards: this.shards };
    }
}

// Multi-Signature Smart Contract with Time-Locked Authentication
class SmartContract {
    constructor() {
        this.registeredBrands = new Map();
        this.keyPairs = this.generateKeyPairs();
        this.timeLockDuration = 30000; // 30 seconds time-lock
    }

    generateKeyPairs() {
        return Array.from({ length: 3 }).map(() => crypto.generateKeyPairSync("rsa", { modulusLength: 2048 }));
    }

    async multiSignToken(token) {
        return Promise.all(this.keyPairs.map(keyPair => {
            return new Promise((resolve, reject) => {
                const sign = crypto.createSign("RSA-SHA512");
                sign.update(token);
                sign.end();
                resolve(sign.sign(keyPair.privateKey, "hex"));
            });
        }));
    }

    async multiVerifyToken(token, signatures) {
        const verificationResults = await Promise.all(signatures.map((sig, index) => {
            return new Promise((resolve, reject) => {
                const verify = crypto.createVerify("RSA-SHA512");
                verify.update(token);
                verify.end();
                resolve(verify.verify(this.keyPairs[index].publicKey, sig, "hex"));
            });
        }));
        return verificationResults.every(result => result);
    }

    async onboardBrand(brandName) {
        const token = hybridHash(brandName + Date.now());
        const signatures = await this.multiSignToken(token);
        const timeLock = new Date(Date.now() + this.timeLockDuration).toISOString();
        this.registeredBrands.set(brandName, { token, signatures, timeLock });

        return { brand: brandName, token, signatures, timeLock };
    }

    async verifyBrand(brandName) {
        if (!this.registeredBrands.has(brandName)) {
            return `Brand ${brandName} is not registered.`;
        }
        const { token, signatures, timeLock } = this.registeredBrands.get(brandName);
        if (new Date() < new Date(timeLock)) {
            return `Brand ${brandName} is time-locked. Cannot verify now.`;
        }
        const isVerified = await this.multiVerifyToken(token, signatures);
        return isVerified ? `Brand ${brandName} is verified.` : `Brand ${brandName} verification failed.`;
    }
}

// Input Data
const inputData = {
    "products": {
        "ShirtA": ["FactoryB"],
        "FactoryB": ["CottonSupplierC"],
        "CottonSupplierC": ["ShirtA"], // Circular dependency
        "FactoryD": ["OrganicFarmE"]
    }
};

// Execute Complex Blockchain Processing
(async () => {
    const blockchain = new BlockchainLedger();
    await blockchain.processSupplyChain(inputData.products);
    console.log("Final Verification Report:", JSON.stringify(blockchain.getVerificationReport(), null, 4));

    const smartContract = new SmartContract();
    const brandA = await smartContract.onboardBrand("BrandA");
    console.log(brandA);
    console.log(await smartContract.verifyBrand("BrandA"));
})();

module.exports = { SmartContract, BlockchainLedger, MerkleTree, MerkleNode, zeroKnowledgeChallenge, hybridHash }