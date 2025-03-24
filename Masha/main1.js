const crypto = require('crypto');

class SmartBatteryManagement {
    constructor(batteryData, threshold) {
        this.batteryData = batteryData; // { timestamp: { chargeLevel, temperature, voltage, current } }
        this.threshold = threshold; // Anomaly detection threshold
        this.chargeCycles = 0; // Track charge cycles
        this.batteryHealth = 100; // Initial battery health in percentage
        this.usagePatterns = { avgUsage: 0 }; // Track usage patterns for AI predictions
        this.chargingEfficiency = 0.9; // Assume 90% charging efficiency
        this.degradationRate = 0.001; // Battery degradation rate per cycle
        this.learningRate = 0.01; // Learning rate for AI predictions
    }

    // Secure hashing for data integrity
    hashData(data) {
        const sortedData = Object.keys(data).sort().reduce((acc, key) => {
            acc[key] = data[key];
            return acc;
        }, {});
        return crypto.createHash('sha256').update(JSON.stringify(sortedData)).digest('hex');
    }

    // Calculate battery health based on charge cycles, temperature, and degradation
    calculateBatteryHealth() {
        const maxChargeCycles = 500; // Assume 500 cycles reduce health to 80%
        const temperatureImpact = 0.1; // 0.1% health reduction per °C above 30°C

        let totalTempImpact = 0;
        for (let timestamp in this.batteryData) {
            const { temperature } = this.batteryData[timestamp];
            if (temperature > 30) {
                totalTempImpact += Math.pow(temperature - 30, 2) * temperatureImpact; // Exponential impact
            }
        }

        const cycleImpact = (this.chargeCycles / maxChargeCycles) * 20; // 20% health reduction over max cycles
        const degradationImpact = this.chargeCycles * this.degradationRate * 100; // Degradation impact
        this.batteryHealth = Math.max(100 - cycleImpact - totalTempImpact - degradationImpact, 0); // Ensure health doesn't go below 0%
        return this.batteryHealth.toFixed(2);
    }

    // Detect anomalies in battery usage
    detectAnomalies() {
        let anomalies = {};

        const timestamps = Object.keys(this.batteryData).sort((a, b) => a - b);
        for (let i = 0; i < timestamps.length; i++) {
            const timestamp = timestamps[i];
            const { chargeLevel, temperature, voltage, current } = this.batteryData[timestamp];

            // Check for abnormal temperature
            if (temperature > this.threshold) {
                anomalies[timestamp] = { type: 'High Temperature', value: temperature };
            }

            // Check for abnormal voltage
            if (voltage < 3.3 || voltage > 4.2) {
                anomalies[timestamp] = { type: 'Abnormal Voltage', value: voltage };
            }

            // Check for abnormal current
            if (current < 0.5 || current > 2.5) {
                anomalies[timestamp] = { type: 'Abnormal Current', value: current };
            }

            // Check for sudden charge level drop
            if (i > 0 && chargeLevel < 10 && this.batteryData[timestamps[i - 1]].chargeLevel > 50) {
                anomalies[timestamp] = { type: 'Sudden Charge Drop', value: chargeLevel };
            }
        }

        return anomalies;
    }

    // Predict remaining battery life based on usage patterns and AI learning
    predictBatteryLife() {
        const avgDischargeRate = this.calculateAverageDischargeRate();
        if (isNaN(avgDischargeRate) || avgDischargeRate <= 0) {
            return 0;
        }

        const remainingCharge = this.getCurrentChargeLevel();
        const predictedLife = (remainingCharge / avgDischargeRate).toFixed(2); // in hours

        // Adjust prediction based on learned usage patterns
        const patternAdjustment = this.learnUsagePatterns();
        const adjustedPrediction = predictedLife * (1 - patternAdjustment);

        return Math.max(adjustedPrediction, 0);
    }

    // Calculate average discharge rate
    calculateAverageDischargeRate() {
        let totalDischarge = 0;
        let totalTime = 0;

        const timestamps = Object.keys(this.batteryData).sort((a, b) => a - b);
        for (let i = 1; i < timestamps.length; i++) {
            const prev = this.batteryData[timestamps[i - 1]];
            const curr = this.batteryData[timestamps[i]];
            const timeDiff = (timestamps[i] - timestamps[i - 1]) / 3600; // in hours
            const discharge = prev.chargeLevel - curr.chargeLevel;

            if (discharge > 0 && timeDiff > 0) {
                totalDischarge += discharge;
                totalTime += timeDiff;
            }
        }

        return totalTime > 0 ? totalDischarge / totalTime : 0; // % per hour
    }

    // Get current charge level
    getCurrentChargeLevel() {
        const timestamps = Object.keys(this.batteryData).sort((a, b) => a - b);
        if (timestamps.length === 0) {
            return 0;
        }
        const latestTimestamp = timestamps[timestamps.length - 1];
        return this.batteryData[latestTimestamp].chargeLevel;
    }

    // Optimize charge cycles
    optimizeChargeCycles() {
        const timestamps = Object.keys(this.batteryData).sort((a, b) => a - b);
        if (timestamps.length === 0) {
            return;
        }

        let lastChargeLevel = this.batteryData[timestamps[0]].chargeLevel;

        for (let i = 1; i < timestamps.length; i++) {
            const currChargeLevel = this.batteryData[timestamps[i]].chargeLevel;

            // Detect a charge cycle (from < 20% to > 80%)
            if (lastChargeLevel < 20 && currChargeLevel > 80) {
                this.chargeCycles++;
            }

            lastChargeLevel = currChargeLevel;
        }

        console.log(`Total charge cycles: ${this.chargeCycles}`);
    }

    // Learn usage patterns for AI predictions
    learnUsagePatterns() {
        const timestamps = Object.keys(this.batteryData).sort((a, b) => a - b);
        let totalUsage = 0;
        let totalTime = 0;

        for (let i = 1; i < timestamps.length; i++) {
            const prev = this.batteryData[timestamps[i - 1]];
            const curr = this.batteryData[timestamps[i]];
            const timeDiff = (timestamps[i] - timestamps[i - 1]) / 3600; // in hours
            const usage = prev.chargeLevel - curr.chargeLevel;

            if (usage > 0 && timeDiff > 0) {
                totalUsage += usage;
                totalTime += timeDiff;
            }
        }

        const avgUsage = totalTime > 0 ? totalUsage / totalTime : 0;
        const patternAdjustment = this.learningRate * (avgUsage - this.usagePatterns.avgUsage);
        this.usagePatterns.avgUsage = avgUsage;

        return patternAdjustment;
    }

    // Simulate battery degradation over time
    simulateDegradation() {
        const timestamps = Object.keys(this.batteryData).sort((a, b) => a - b);
        if (timestamps.length === 0) {
            return;
        }

        const latestTimestamp = timestamps[timestamps.length - 1];
        const { chargeLevel, temperature } = this.batteryData[latestTimestamp];

        // Degrade battery health based on temperature and charge cycles
        if (temperature > 30) {
            this.batteryHealth -= Math.pow(temperature - 30, 2) * this.degradationRate; // Exponential impact
        }

        if (chargeLevel < 20 || chargeLevel > 80) {
            this.batteryHealth -= this.degradationRate;
        }

        this.batteryHealth = Math.max(this.batteryHealth, 0); // Ensure health doesn't go below 0%
    }

    // Run battery management system
    async runBatteryManagement() {
        console.log("Running AI-Powered Smart Battery Management...");

        // Optimize charge cycles
        this.optimizeChargeCycles();

        // Calculate battery health
        const health = this.calculateBatteryHealth();
        console.log(`Battery Health: ${health}%`);

        // Predict battery life
        const predictedLife = this.predictBatteryLife();
        console.log(`Predicted Battery Life: ${predictedLife} hours`);

        // Detect anomalies
        const anomalies = this.detectAnomalies();
        if (Object.keys(anomalies).length === 0) {
            console.log("No anomalies detected.");
        } else {
            console.log("Potential anomalies detected:");
            for (let timestamp in anomalies) {
                console.log(`Timestamp: ${timestamp}, Type: ${anomalies[timestamp].type}, Value: ${anomalies[timestamp].value}`);
            }
        }

        // Simulate battery degradation
        this.simulateDegradation();
        console.log(`Updated Battery Health after Degradation: ${this.batteryHealth.toFixed(2)}%`);

        // Learn usage patterns
        this.learnUsagePatterns();
        console.log(`Learned Usage Patterns: Avg Usage Rate: ${this.usagePatterns.avgUsage.toFixed(2)}%/hour`);
    }
}

// Sample predefined battery data (no randomness)
const batteryData = {
    1672531200: { chargeLevel: 100, temperature: 25, voltage: 4.1, current: 1.2 },
    1672534800: { chargeLevel: 95, temperature: 26, voltage: 4.0, current: 1.1 },
    1672538400: { chargeLevel: 90, temperature: 27, voltage: 3.9, current: 1.0 },
    1672542000: { chargeLevel: 85, temperature: 28, voltage: 3.8, current: 0.9 },
    1672545600: { chargeLevel: 80, temperature: 29, voltage: 3.7, current: 0.8 },
    1672549200: { chargeLevel: 75, temperature: 30, voltage: 3.6, current: 0.7 },
    1672552800: { chargeLevel: 70, temperature: 31, voltage: 3.5, current: 0.6 },
    1672556400: { chargeLevel: 65, temperature: 32, voltage: 3.4, current: 0.5 },
    1672560000: { chargeLevel: 60, temperature: 33, voltage: 3.3, current: 0.4 },
    1672563600: { chargeLevel: 55, temperature: 34, voltage: 3.2, current: 0.3 },
    1672567200: { chargeLevel: 50, temperature: 35, voltage: 3.1, current: 0.2 },
    1672570800: { chargeLevel: 45, temperature: 36, voltage: 3.0, current: 0.1 },
    1672574400: { chargeLevel: 40, temperature: 37, voltage: 2.9, current: 0.0 },
    1672578000: { chargeLevel: 35, temperature: 38, voltage: 2.8, current: -0.1 },
    1672581600: { chargeLevel: 30, temperature: 39, voltage: 2.7, current: -0.2 },
    1672585200: { chargeLevel: 25, temperature: 40, voltage: 2.6, current: -0.3 },
    1672588800: { chargeLevel: 20, temperature: 41, voltage: 2.5, current: -0.4 },
    1672592400: { chargeLevel: 15, temperature: 42, voltage: 2.4, current: -0.5 },
    1672596000: { chargeLevel: 10, temperature: 43, voltage: 2.3, current: -0.6 },
    1672599600: { chargeLevel: 5, temperature: 44, voltage: 2.2, current: -0.7 },
    1672603200: { chargeLevel: 0, temperature: 45, voltage: 2.1, current: -0.8 },
};

// Threshold for anomaly detection
const threshold = 50;

// Run battery management
const batteryManager = new SmartBatteryManagement(batteryData, threshold);
batteryManager.runBatteryManagement();


module.exports = {SmartBatteryManagement}