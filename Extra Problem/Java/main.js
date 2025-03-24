
// 2. Blockchain-Powered Oil Spill Detection and Response System
const crypto = require("crypto");

class Block {
    constructor(index, timestamp, data, previousHash = "", validators = []) {
        this.index = index;
        this.timestamp = timestamp;
        this.data = data;
        this.previousHash = previousHash;
        this.validators = validators;
        this.hash = this.calculateHash();
        this.nonce = 0;
        this.energyConsumption = 0;
    }

    calculateHash() {
        return crypto.createHash("sha256").update(
            this.index + this.timestamp + JSON.stringify(this.data) +
            this.previousHash + this.validators.join("") + this.nonce
        ).digest("hex");
    }

    mineBlock(difficulty) {
        const start = Date.now();
        while (this.hash.substring(0, difficulty) !== "0".repeat(difficulty)) {
            this.nonce++;
            this.hash = this.calculateHash();
        }
        this.energyConsumption = (Date.now() - start) * 0.05; // Energy cost simulated in kWh
    }
}

class Blockchain {
    constructor() {
        this.chain = [this.createGenesisBlock()];
        this.validators = { "Validator1": 100, "Validator2": 100, "Validator3": 100 };
        this.reputationScores = {};
        this.incidentHistory = [];
        this.environmentalImpact = {};
        this.difficulty = 4;
        this.insurance = { "OilCorp": 0.5, "EcoOil": 0.6, "GreenEnergy": 0.4 };
        this.predictedRisk = {};
        this.ecoCredits = {};
    }

    createGenesisBlock() {
        return new Block(0, Date.now(), { message: "Genesis Block" }, "0", []);
    }

    getLatestBlock() {
        return this.chain[this.chain.length - 1];
    }

    getReputation(company) {
        return this.reputationScores[company] || 100;
    }

    updateReputation(company, severity) {
        if (!this.reputationScores[company]) this.reputationScores[company] = 100;
        const penalties = { high: 30, medium: 15, low: 7 };
        this.reputationScores[company] -= penalties[severity] || 0;
        if (this.reputationScores[company] < 0) this.reputationScores[company] = 0;
    }

    updateEnvironmentalImpact(location, severity) {
        if (!this.environmentalImpact[location]) this.environmentalImpact[location] = 0;
        const impactScores = { high: 50, medium: 25, low: 10 };
        this.environmentalImpact[location] += impactScores[severity];
    }

    adjustDifficulty() {
        let recentSpills = this.incidentHistory.length;
        if (recentSpills > 3) {
            this.difficulty = Math.min(this.difficulty + 1, 6);
        } else if (recentSpills === 0) {
            this.difficulty = Math.max(this.difficulty - 1, 3);
        }
    }

    adjustInsuranceRates(company) {
        let incidentCount = this.incidentHistory.filter(event => event.responsible_party === company).length;
        if (this.reputationScores[company] < 50 || incidentCount > 2) {
            this.insurance[company] = Math.min(this.insurance[company] + 0.1, 1.0);
        } else {
            this.insurance[company] = Math.max(this.insurance[company] - 0.05, 0.3);
        }
    }

    predictSpillRisk(location) {
        if (!this.predictedRisk[location]) {
            this.predictedRisk[location] = Math.random() * 100;
        }
        return this.predictedRisk[location] > 70 ? "High Risk" : "Low Risk";
    }

    addBlock(newBlock) {
        newBlock.validators = this.selectValidators();
        this.adjustDifficulty();
        newBlock.mineBlock(this.difficulty);
        this.chain.push(newBlock);
    }

    selectValidators() {
        return Object.keys(this.validators).sort(() => 0.5 - Math.random()).slice(0, 3);
    }

    earnEcoCredits(company, amount) {
        if (!this.ecoCredits[company]) this.ecoCredits[company] = 0;
        this.ecoCredits[company] += amount;
    }
}

class SmartContract {
    static calculatePenalty(event, blockchain) {
        let basePenalty = { high: 6_000_000, medium: 3_000_000, low: 750_000 }[event.severity] || 200_000;
        let reputation = blockchain.getReputation(event.responsible_party);
        let previousIncidents = blockchain.incidentHistory.filter(inc => inc.responsible_party === event.responsible_party).length;

        let penalty = Math.round(basePenalty * (1 + previousIncidents * 0.3) * ((100 - reputation) / 100 + 1.5));

        let insuranceCoverage = blockchain.insurance[event.responsible_party] || 0;
        return Math.round(penalty * (1 - insuranceCoverage));
    }
}

class EmergencyResourceManager {
    static allocateResources(severity) {
        let availableShips = ["RescueShip1", "RescueShip2", "RescueShip3"];
        let availableEquipment = ["Booms", "Skimmers", "Dispersants"];
        let selectedShip = availableShips[Math.floor(Math.random() * availableShips.length)];
        let selectedEquipment = availableEquipment.slice(0, severity === "high" ? 3 : severity === "medium" ? 2 : 1);
        return { ship: selectedShip, equipment: selectedEquipment };
    }
}

class OilSpillToken {
    constructor() {
        this.balances = {};
    }

    credit(company, amount) {
        if (!this.balances[company]) this.balances[company] = 0;
        this.balances[company] += amount;
    }

    debit(company, amount) {
        if (this.balances[company] >= amount) {
            this.balances[company] -= amount;
            return true;
        }
        return false;
    }
}

const oilSpillBlockchain = new Blockchain();
const oilToken = new OilSpillToken();

function handleOilSpill(event) {
    console.log(`Analyzing spill at ${event.location}... Predicted Risk: ${oilSpillBlockchain.predictSpillRisk(event.location)}`);

    let penalty = SmartContract.calculatePenalty(event, oilSpillBlockchain);
    let resources = EmergencyResourceManager.allocateResources(event.severity);

    if (oilToken.debit(event.responsible_party, penalty)) {
        console.log(`${event.responsible_party} paid penalty of $${penalty} using Oil Spill Tokens.`);
    } else {
        console.log(`${event.responsible_party} unable to pay penalty. Legal action may follow.`);
    }

    oilSpillBlockchain.updateReputation(event.responsible_party, event.severity);
    oilSpillBlockchain.adjustInsuranceRates(event.responsible_party);
    oilSpillBlockchain.incidentHistory.push(event);

    let newBlock = new Block(oilSpillBlockchain.chain.length, Date.now(), {
        event_id: event.event_id,
        location: event.location,
        severity: event.severity,
        responsible_party: event.responsible_party,
        penalty: penalty,
        resources_allocated: resources
    });

    oilSpillBlockchain.addBlock(newBlock);
    console.log("New block added:", newBlock);
}

// Simulated events
const spillEvents = [
    { event_id: "spill_2026_001", location: "Gulf of Mexico", severity: "high", responsible_party: "OilCorp" },
    { event_id: "spill_2026_002", location: "North Sea", severity: "medium", responsible_party: "EcoOil" }
];

spillEvents.forEach(event => handleOilSpill(event));

console.log("Updated Blockchain:", JSON.stringify(oilSpillBlockchain.chain, null, 4));


module.exports = {handleOilSpill, OilSpillToken , EmergencyResourceManager, SmartContract, Blockchain, Block}