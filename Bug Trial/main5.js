const crypto = require('crypto');

class Billboard {
    constructor(id, ads, batteryCapacity) {
        this.id = id;
        this.ads = ads;
        this.adHashes = this.ads.map(ad => this.hashAdContent(ad));
        this.currentAdIndex = 0;
        this.brightnessLevel = 50;
        this.battery = batteryCapacity;
        this.solarChargeRate = 10; // Solar power stored per update cycle
        this.consumptionRate = 5; // Power consumed per update cycle
        this.energyEfficiency = 0;
    }

    hashAdContent(ad) {
        return crypto.createHash('sha256').update(ad).digest('hex');
    }

    verifyAdContent(ad) {
        const hash = this.hashAdContent(ad);
        return this.adHashes.includes(hash);
    }

    adjustBrightness(sunlightIntensity) {
        if (sunlightIntensity > 80) {
            this.brightnessLevel = 100;
        } else if (sunlightIntensity > 60) {
            this.brightnessLevel = 80;
        } else if (sunlightIntensity > 40) {
            this.brightnessLevel = 60;
        } else {
            this.brightnessLevel = 40;
        }
    }

    rotateAd() {
        this.currentAdIndex = (this.currentAdIndex + 1) % this.ads.length;
    }

    storeSolarEnergy(sunlightIntensity) {
        this.battery += this.solarChargeRate * (sunlightIntensity / 100);
        if (this.battery > 100) this.battery = 100;
    }

    consumeEnergy() {
        this.battery -= this.consumptionRate;
        if (this.battery < 0) this.battery = 0;
    }

    calculateEnergyEfficiency() {
        this.energyEfficiency = (this.brightnessLevel / this.consumptionRate) * 100;
    }

    display() {
        console.log(`Billboard ${this.id}:`);
        console.log(`  Current Ad: ${this.ads[this.currentAdIndex]}`);
        console.log(`  Brightness: ${this.brightnessLevel}%`);
        console.log(`  Battery: ${this.battery.toFixed(2)}%`);
        console.log(`  Energy Efficiency: ${this.energyEfficiency.toFixed(2)}%`);
        console.log("------------------------");
    }
}

class UVSensitiveMaterial {
    constructor() {
        this.color = "Normal";
    }

    adjustColor(sunlightIntensity) {
        if (sunlightIntensity > 80) {
            this.color = "Bright Yellow";
        } else if (sunlightIntensity > 60) {
            this.color = "Orange";
        } else if (sunlightIntensity > 40) {
            this.color = "Light Red";
        } else {
            this.color = "Normal";
        }
    }

    display() {
        console.log(`UV-Sensitive Ad Material Color: ${this.color}`);
    }
}

class AIAnalytics {
    constructor() {
        this.engagementTimes = {};
        this.adPerformance = {};
    }

    analyzeEngagement(sunlightIntensity, timeSlot, ad) {
        if (!this.engagementTimes[timeSlot]) {
            this.engagementTimes[timeSlot] = { count: 0, totalSunlight: 0 };
        }
        this.engagementTimes[timeSlot].count += 1;
        this.engagementTimes[timeSlot].totalSunlight += sunlightIntensity;

        if (!this.adPerformance[ad]) {
            this.adPerformance[ad] = { views: 0, totalSunlight: 0 };
        }
        this.adPerformance[ad].views += 1;
        this.adPerformance[ad].totalSunlight += sunlightIntensity;
    }

    displayAnalytics() {
        console.log("AI Engagement Analytics:");
        for (const timeSlot in this.engagementTimes) {
            const data = this.engagementTimes[timeSlot];
            console.log(`  Time Slot: ${timeSlot}, Avg Sunlight: ${(data.totalSunlight / data.count).toFixed(2)}%`);
        }
        console.log("------------------------");

        console.log("Ad Performance Analytics:");
        for (const ad in this.adPerformance) {
            const data = this.adPerformance[ad];
            console.log(`  Ad: ${ad}, Views: ${data.views}, Avg Sunlight: ${(data.totalSunlight / data.views).toFixed(2)}%`);
        }
        console.log("------------------------");
    }
}

class DynamicPricing {
    constructor(basePrice) {
        this.basePrice = basePrice;
    }

    calculatePrice(sunlightIntensity, engagement) {
        let priceMultiplier = 1 + (sunlightIntensity / 100) + (engagement / 100);
        return this.basePrice * priceMultiplier;
    }
}

// Simulated sunlight levels for different times of the day
const sunlightLevels = {
    "06:00 AM": 30, "07:00 AM": 50, "08:00 AM": 70,
    "09:00 AM": 90, "10:00 AM": 95, "11:00 AM": 100,
    "12:00 PM": 98, "01:00 PM": 90, "02:00 PM": 85,
    "03:00 PM": 80, "04:00 PM": 60, "05:00 PM": 40,
    "06:00 PM": 20, "07:00 PM": 10, "08:00 PM": 5
};

const billboard1 = new Billboard(1, ["Ad A", "Ad B", "Ad C"], 50);
const billboard2 = new Billboard(2, ["Ad X", "Ad Y", "Ad Z"], 50);
const uvMaterial = new UVSensitiveMaterial();
const aiAnalytics = new AIAnalytics();
const pricingModel = new DynamicPricing(100);

console.log("Starting AI-Powered Sunlight-Based Outdoor Advertisement System...\n");

for (const time in sunlightLevels) {
    console.log(`Time: ${time}`);
    let sunlightIntensity = sunlightLevels[time];

    // Adjust billboards
    billboard1.adjustBrightness(sunlightIntensity);
    billboard1.storeSolarEnergy(sunlightIntensity);
    billboard1.consumeEnergy();
    billboard1.calculateEnergyEfficiency();
    billboard1.rotateAd();
    billboard1.display();

    billboard2.adjustBrightness(sunlightIntensity);
    billboard2.storeSolarEnergy(sunlightIntensity);
    billboard2.consumeEnergy();
    billboard2.calculateEnergyEfficiency();
    billboard2.rotateAd();
    billboard2.display();

    // Adjust UV-sensitive material
    uvMaterial.adjustColor(sunlightIntensity);
    uvMaterial.display();

    // AI Analytics
    aiAnalytics.analyzeEngagement(sunlightIntensity, time, billboard1.ads[billboard1.currentAdIndex]);
    aiAnalytics.analyzeEngagement(sunlightIntensity, time, billboard2.ads[billboard2.currentAdIndex]);

    // Dynamic Pricing
    const price1 = pricingModel.calculatePrice(sunlightIntensity, aiAnalytics.engagementTimes[time].count);
    const price2 = pricingModel.calculatePrice(sunlightIntensity, aiAnalytics.engagementTimes[time].count);
    console.log(`Dynamic Pricing for Billboard 1: $${price1.toFixed(2)}`);
    console.log(`Dynamic Pricing for Billboard 2: $${price2.toFixed(2)}`);
    console.log("------------------------");
}

aiAnalytics.displayAnalytics();
console.log("Simulation Complete.");