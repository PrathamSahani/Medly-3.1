const crypto = require('crypto');

class AirPurifier {
    constructor() {
        this.airQuality = 100; // Starts at 100% clean air
        this.smokeLevel = 0; // No smoke initially
        this.purifierOn = false;
        this.ventilationOn = false;
        this.alertSent = false;
        this.airQualityReport = [];
        this.filterLife = 100; // Filter life starts at 100%
        this.energyConsumption = 0; // Track energy consumption in kWh
        this.historicalData = [];
        this.filterReplacementAlert = false;
        this.energyEfficiency = 0; // Energy efficiency in percentage
        this.airQualityTrend = []; // Track air quality trends over time
        this.maxSmokeThreshold = 50; // Maximum smoke level before emergency mode
        this.emergencyMode = false; // Emergency mode for extreme smoke levels
        this.encryptionKey = crypto.randomBytes(32); // Generate a random 32-byte key
        this.iv = crypto.randomBytes(16); // Generate a random 16-byte IV
    }

    detectSmoke() {
        // Simulate increasing smoke levels without randomness
        if (this.airQuality > 20) {
            this.smokeLevel += 5;
            this.airQuality -= 5;
        }
    }

    activatePurifier() {
        if (this.smokeLevel > 10) {
            this.purifierOn = true;
        }
    }

    purifyAir() {
        if (this.purifierOn) {
            this.smokeLevel -= 3;
            this.airQuality += 3;
            this.filterLife -= 0.1; // Filter degrades with use
            this.energyConsumption += 0.05; // Energy consumption in kWh
            if (this.smokeLevel <= 0) {
                this.smokeLevel = 0;
                this.purifierOn = false;
            }
        }
    }

    controlVentilation() {
        if (this.airQuality < 40) {
            this.ventilationOn = true;
            this.airQuality += 2;
            this.energyConsumption += 0.02; // Energy consumption in kWh
        } else {
            this.ventilationOn = false;
        }
    }

    sendAlert() {
        if (this.airQuality < 30 && !this.alertSent) {
            console.log("ALERT: Poor air quality detected! Activating purifier and ventilation.");
            this.alertSent = true;
        } else if (this.airQuality < 50 && !this.alertSent) {
            console.log("WARNING: Moderate air quality detected. Monitoring situation.");
            this.alertSent = true;
        }
    }

    checkFilterLife() {
        if (this.filterLife <= 20 && !this.filterReplacementAlert) {
            console.log("ALERT: Filter life is below 20%. Please replace the filter soon.");
            this.filterReplacementAlert = true;
        } else if (this.filterLife <= 0) {
            console.log("CRITICAL ALERT: Filter life is 0%. Replace the filter immediately!");
            this.filterLife = 0;
        }
    }

    calculateEnergyEfficiency() {
        const totalEnergy = this.energyConsumption;
        const purifierEnergy = this.purifierOn ? 0.05 : 0;
        const ventilationEnergy = this.ventilationOn ? 0.02 : 0;
        const totalPossibleEnergy = purifierEnergy + ventilationEnergy;
        this.energyEfficiency = totalPossibleEnergy > 0 ? ((totalEnergy / totalPossibleEnergy) * 100) : 0;
    }

    analyzeAirQualityTrend() {
        this.airQualityTrend.push(this.airQuality);
        if (this.airQualityTrend.length > 10) {
            const trend = this.calculateTrend(this.airQualityTrend);
            console.log(`Air Quality Trend: ${trend}`);
        }
    }

    calculateTrend(data) {
        const sum = data.reduce((acc, val) => acc + val, 0);
        const avg = sum / data.length;
        if (avg > 70) {
            return "Improving";
        } else if (avg > 40) {
            return "Stable";
        } else {
            return "Degrading";
        }
    }

    activateEmergencyMode() {
        if (this.smokeLevel >= this.maxSmokeThreshold) {
            this.emergencyMode = true;
            console.log("EMERGENCY MODE: Smoke levels are critically high! Maximizing purification and ventilation.");
            this.purifierOn = true;
            this.ventilationOn = true;
            this.smokeLevel -= 5;
            this.airQuality += 5;
            this.filterLife -= 0.2;
            this.energyConsumption += 0.1;
        } else {
            this.emergencyMode = false;
        }
    }

    logAirQuality() {
        this.airQualityReport.push({
            airQuality: this.airQuality,
            smokeLevel: this.smokeLevel,
            purifierOn: this.purifierOn,
            ventilationOn: this.ventilationOn,
            filterLife: this.filterLife,
            energyConsumption: this.energyConsumption,
            energyEfficiency: this.energyEfficiency,
            emergencyMode: this.emergencyMode
        });
    }

    generateReport() {
        console.log("\nAir Quality Report:");
        this.airQualityReport.forEach((entry, index) => {
            console.log(`Minute ${index + 1}: AQ ${entry.airQuality}, Smoke ${entry.smokeLevel}, Purifier ${entry.purifierOn ? "ON" : "OFF"}, Ventilation ${entry.ventilationOn ? "ON" : "OFF"}, Filter Life ${entry.filterLife.toFixed(2)}%, Energy Used ${entry.energyConsumption.toFixed(2)} kWh, Energy Efficiency ${entry.energyEfficiency.toFixed(2)}%, Emergency Mode ${entry.emergencyMode ? "ON" : "OFF"}`);
        });
    }

    encryptData(data) {
        const cipher = crypto.createCipheriv('aes-256-cbc', this.encryptionKey, this.iv);
        let encrypted = cipher.update(JSON.stringify(data), 'utf8', 'hex');
        encrypted += cipher.final('hex');
        return encrypted;
    }

    saveHistoricalData() {
        const encryptedData = this.encryptData(this.airQualityReport);
        this.historicalData.push(encryptedData);
        console.log("\nHistorical data saved and encrypted.");
    }

    analyzeHistoricalData() {
        if (this.historicalData.length > 0) {
            const decryptedData = this.decryptData(this.historicalData[0]);
            const data = JSON.parse(decryptedData);
            const averageAirQuality = data.reduce((sum, entry) => sum + entry.airQuality, 0) / data.length;
            const averageEnergyEfficiency = data.reduce((sum, entry) => sum + entry.energyEfficiency, 0) / data.length;
            console.log(`\nHistorical Data Analysis: Average Air Quality over ${data.length} minutes was ${averageAirQuality.toFixed(2)}%`);
            console.log(`Average Energy Efficiency over ${data.length} minutes was ${averageEnergyEfficiency.toFixed(2)}%`);
        } else {
            console.log("\nNo historical data available for analysis.");
        }
    }

    decryptData(encryptedData) {
        const decipher = crypto.createDecipheriv('aes-256-cbc', this.encryptionKey, this.iv);
        let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
        decrypted += decipher.final('utf8');
        return decrypted;
    }

    runSimulation(minutes) {
        for (let i = 0; i < minutes; i++) {
            this.detectSmoke();
            this.activatePurifier();
            this.purifyAir();
            this.controlVentilation();
            this.sendAlert();
            this.checkFilterLife();
            this.calculateEnergyEfficiency();
            this.analyzeAirQualityTrend();
            this.activateEmergencyMode();
            this.logAirQuality();
        }
        this.generateReport();
        this.saveHistoricalData();
        this.analyzeHistoricalData();
    }
}

// Instantiate and run simulation for 50 minutes
const purifier = new AirPurifier();
purifier.runSimulation(50);