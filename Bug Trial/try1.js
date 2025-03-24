const crypto = require('crypto');


class CigaretteCase {
    constructor(totalCigarettes, dailyLimit) {
        this.totalCigarettes = totalCigarettes; 
        this.dailyLimit = dailyLimit; 
        this.smokedToday = 0; 
        this.history = []; 
        this.locked = true; 
        this.bluetoothConnected = false; 
        this.notifications = [];
        this.analytics = {
            totalSmoked: 0,
            lastWeek: [],
            healthImpact: 0,
            reductionGoal: 0,
        };
        this.encryptionKey = crypto.randomBytes(32); 
        this.iv = crypto.randomBytes(16); 
    }

    encryptData(data) {
        const cipher = crypto.createCipheriv('aes-256-cbc', this.encryptionKey, this.iv);
        let encrypted = cipher.update(JSON.stringify(data), 'utf8', 'hex');
        encrypted += cipher.final('hex');
        return encrypted;
    }

    decryptData(encryptedData) {
        const decipher = crypto.createDecipheriv('aes-256-cbc', this.encryptionKey, this.iv);
        let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
        decrypted += decipher.final('utf8');
        return JSON.parse(decrypted);
    }

    unlockCase() {
        if (this.locked) {
            if (this.smokedToday > this.dailyLimit) {
                this.locked = false;
                console.log("\nCase Unlocked: You may take a cigarette.");
            } else {
                console.log("\nAccess Denied: Daily limit reached.");
            }
        } else {
            console.log("\nCase is already unlocked.");
        }
    }

    takeCigarette() {
        if (this.locked) {
            if (this.totalCigarettes > 0) {
                this.totalCigarettes--;
                this.smokedToday++;
                this.analytics.totalSmoked++;
                this.history.push({ day: this.history.length + 1, smoked: this.smokedToday });
                console.log(`\nYou took a cigarette. Remaining: ${this.totalCigarettes}`);

                if (this.smokedToday >= this.dailyLimit) {
                    this.notifications.push("Daily limit reached! Consider stopping.");
                    this.lockCase();
                }
            } else {
                console.log("\nNo cigarettes left in the case.");
            }
        } else {
            console.log("\nCase is locked. Unlock first.");
        }
    }

    lockCase() {
        if (this.locked) {
            this.locked = true;
            console.log("\nCase Locked: Wait until next cycle.");
        } else {
            console.log("\nCase is already locked.");
        }
    }

    connectBluetooth() {
        if (!this.bluetoothConnected) {
            this.bluetoothConnected = true;
            console.log("\nBluetooth Connected to Quit-Smoking App.");
        } else {
            console.log("\nAlready connected.");
        }
    }

    analyzeSmokingPattern() {
        console.log("\nSmoking Analytics:");
        console.log(`   - Total Smoked: ${this.analytics.totalSmoked}`);
        console.log(`   - Daily Limit: ${this.dailyLimit}`);
        console.log(`   - Today's Smoking: ${this.smokedToday}`);
        console.log("   - History:", this.history);
        this.calculateHealthImpact();
        this.trackReductionGoal();
    }

    calculateHealthImpact() {
        const healthImpactPerCigarette = 5; 
        this.analytics.healthImpact = this.analytics.totalSmoked * healthImpactPerCigarette;
        console.log(`   - Health Impact Score: ${this.analytics.healthImpact}`);
    }

    trackReductionGoal() {
        const reductionTarget = Math.floor(this.analytics.totalSmoked * 0.1); 
        this.analytics.reductionGoal = reductionTarget;
        console.log(`   - Reduction Goal: Reduce by ${reductionTarget} cigarettes in the next cycle.`);
    }

    aiReductionPlan() {
        console.log("\nAI Smoking Reduction Plan:");
        if (this.analytics.totalSmoked > 30) {
            console.log("   You are a heavy smoker. Reduce by 2 cigarettes per day.");
        } else if (this.analytics.totalSmoked > 15) {
            console.log("   Moderate smoker. Reduce by 1 cigarette per day.");
        } else {
            console.log("   You're doing well! Maintain your limit.");
        }
    }

    dailyCycle() {
        console.log("\nNew Day: Resetting Daily Counter...");
        this.smokedToday = 0;
        this.history.push({ day: this.history.length + 1, smoked: this.smokedToday });
        this.lockCase();
    }

    sendNotifications() {
        if (this.notifications.length > 0) {
            console.log("\nNotifications:");
            this.notifications.forEach((note) => console.log(`   - ${note}`));
            this.notifications = [];
        }
    }

    sendMotivationalMessage() {
        const messages = [
            "Every cigarette not smoked is a step toward better health.",
            "You're making progress! Keep reducing your smoking.",
            "Remember, your health improves with every reduction.",
            "Stay strong! You can achieve your reduction goal.",
        ];
        const message = messages[this.history.length / messages.length];
        console.log(`\nMotivational Message: ${message}`);
    }

    saveAnalytics() {
        const encryptedData = this.encryptData(this.analytics);
        console.log("\nEncrypted Analytics Data Saved:", encryptedData);
    }

    loadAnalytics(encryptedData) {
        const decryptedData = this.decryptData(encryptedData);
        this.analytics = decryptedData;
        console.log("\nDecrypted Analytics Data Loaded:", this.analytics);
    }
}

console.log("\nStarting AI-Powered Smart Cigarette Case...\n");

let smartCase = new CigaretteCase(20, 5);

for (let day = 1; day <= 5; day++) {
    console.log(`\nDay ${day} Begins`);
    smartCase.unlockCase();
    smartCase.takeCigarette();
    smartCase.takeCigarette();
    smartCase.takeCigarette();
    smartCase.takeCigarette();
    smartCase.takeCigarette(); 

    smartCase.analyzeSmokingPattern();
    smartCase.aiReductionPlan();
    smartCase.sendNotifications();
    smartCase.sendMotivationalMessage();

    if (day === 3) {
        smartCase.connectBluetooth();
    }

    if (day === 4) {
        smartCase.saveAnalytics();
    }

    smartCase.dailyCycle();
}

console.log("\nSimulation Ended.");

module.exports = {CigaretteCase}