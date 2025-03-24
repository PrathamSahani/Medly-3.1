// 3. Blockchain-Based Ethical Meat & Dairy Supply Chain

const crypto = require('crypto');

class Block {
    constructor(index, timestamp, data, previousHash = '', signature = '') {
        this.index = index;
        this.timestamp = timestamp;
        this.data = data; // Includes farm, transport, processing, audit, and ownership info
        this.previousHash = previousHash;
        this.hash = this.calculateHash();
        this.nonce = 0;
        this.signature = signature; // Digital Signature
    }

    calculateHash() {
        return crypto.createHash('sha256')
            .update(this.index + this.timestamp + JSON.stringify(this.data) + this.previousHash + this.nonce)
            .digest('hex');
    }

    signBlock(privateKey) {
        this.signature = crypto.createSign('sha256').update(this.hash).sign(privateKey, 'hex');
    }

    verifySignature(publicKey) {
        const verify = crypto.createVerify('sha256').update(this.hash);
        return verify.verify(publicKey, this.signature, 'hex');
    }

    mineBlock(difficulty) {
        while (this.hash.substring(0, difficulty) !== Array(difficulty + 1).join("0")) {
            this.nonce++;
            this.hash = this.calculateHash();
        }
        console.log(`Block mined: ${this.hash}`);
    }
}

class Blockchain {
    constructor() {
        this.chain = [this.createGenesisBlock()];
        this.difficulty = 4;
    }

    createGenesisBlock() {
        return new Block(0, new Date().toISOString(), "Genesis Block", "0");
    }

    getLatestBlock() {
        return this.chain[this.chain.length - 1];
    }

    addBlock(newBlock, privateKey) {
        newBlock.previousHash = this.getLatestBlock().hash;
        newBlock.mineBlock(this.difficulty);
        newBlock.signBlock(privateKey);
        this.chain.push(newBlock);
    }

    isChainValid(publicKey) {
        for (let i = 1; i < this.chain.length; i++) {
            const currentBlock = this.chain[i];
            const previousBlock = this.chain[i - 1];

            if (currentBlock.hash !== currentBlock.calculateHash()) {
                return false;
            }
            if (currentBlock.previousHash !== previousBlock.hash) {
                return false;
            }
            if (!currentBlock.verifySignature(publicKey)) {
                return false;
            }
        }
        return true;
    }
}

class EthicalMeatDairySupplyChain {
    constructor() {
        this.blockchain = new Blockchain();
        this.privateKey = crypto.generateKeyPairSync('rsa', {
            modulusLength: 2048
        }).privateKey;
        this.publicKey = crypto.createPublicKey(this.privateKey);
    }

    certifyAnimalWelfare(certificationData) {
        const newBlock = new Block(
            this.blockchain.chain.length,
            new Date().toISOString(),
            { type: "Animal Welfare Certification", details: certificationData },
            this.blockchain.getLatestBlock().hash
        );
        this.blockchain.addBlock(newBlock, this.privateKey);
    }

    transportToProcessor(transportData) {
        const newBlock = new Block(
            this.blockchain.chain.length,
            new Date().toISOString(),
            { type: "Cold Chain Logistics", details: transportData },
            this.blockchain.getLatestBlock().hash
        );
        this.blockchain.addBlock(newBlock, this.privateKey);
    }

    processAtFacility(processingData) {
        const newBlock = new Block(
            this.blockchain.chain.length,
            new Date().toISOString(),
            { type: "Meat/Dairy Processing", details: processingData },
            this.blockchain.getLatestBlock().hash
        );
        this.blockchain.addBlock(newBlock, this.privateKey);
    }

    transportToRetail(transportData) {
        const newBlock = new Block(
            this.blockchain.chain.length,
            new Date().toISOString(),
            { type: "Retail Distribution", details: transportData },
            this.blockchain.getLatestBlock().hash
        );
        this.blockchain.addBlock(newBlock, this.privateKey);
    }

    conductAudit(auditData) {
        const newBlock = new Block(
            this.blockchain.chain.length,
            new Date().toISOString(),
            { type: "Supply Chain Audit", details: auditData },
            this.blockchain.getLatestBlock().hash
        );
        this.blockchain.addBlock(newBlock, this.privateKey);
    }

    transferOwnership(ownershipData) {
        const newBlock = new Block(
            this.blockchain.chain.length,
            new Date().toISOString(),
            { type: "Supply Chain Handover", details: ownershipData },
            this.blockchain.getLatestBlock().hash
        );
        this.blockchain.addBlock(newBlock, this.privateKey);
    }

    reportEthicalConcern(issueData) {
        const newBlock = new Block(
            this.blockchain.chain.length,
            new Date().toISOString(),
            { type: "Ethical Concern Report", details: issueData },
            this.blockchain.getLatestBlock().hash
        );
        this.blockchain.addBlock(newBlock, this.privateKey);
    }

    verifyProduct(productId) {
        let productHistory = [];
        let latestOwner = null;
        let expiryFlag = "Valid";
        let tamperProof = this.blockchain.isChainValid(this.publicKey) ? "Yes" : "No";

        for (let block of this.blockchain.chain) {
            if (block.data.details && block.data.details.product_id === productId) {
                productHistory.push({
                    step: block.data.type,
                    timestamp: block.timestamp,
                    details: block.data.details
                });

                if (block.data.type === "Supply Chain Handover") {
                    latestOwner = block.data.details.new_owner;
                }

                if (block.data.type === "Cold Chain Logistics" && new Date(block.data.details.expiry_date) < new Date()) {
                    expiryFlag = "Expired";
                }
            }
        }

        if (productHistory.length > 0) {
            return {
                verification_status: "Authentic",
                latest_owner: latestOwner,
                expiry_status: expiryFlag,
                product_history: productHistory,
                tamper_proof: tamperProof,
                verification_hash: crypto.createHash('sha256').update(JSON.stringify(productHistory)).digest('hex')
            };
        }

        return { verification_status: "Not Found" };
    }
}

// Example Usage
const supplyChain = new EthicalMeatDairySupplyChain();

supplyChain.certifyAnimalWelfare({
    product_id: "MEAT_101",
    farm_id: "FARM_789",
    certification: "Certified Humane",
    certifying_authority: "USDA",
    animal_welfare_score: "98%",
    farm_location: "Texas, USA"
});

supplyChain.transportToProcessor({
    product_id: "MEAT_101",
    transporter_id: "LOGISTICS_303",
    temperature_control: "Maintained at -2°C",
    transport_status: "Delivered",
    expiry_date: "2025-06-15"
});

// Check product authenticity
console.log(JSON.stringify(supplyChain.verifyProduct("MEAT_101"), null, 2));
