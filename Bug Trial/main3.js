// AI-Powered Waste Management System for Apartment Societies

class WasteBin {
    constructor(id, type, capacity) {
        this.id = id;
        this.type = type; // Organic, Recyclable, Hazardous, General
        this.capacity = capacity; // in liters
        this.currentLevel = 0; // current waste level in liters
    }

    addWaste(amount) {
        if (this.currentLevel + amount <= this.capacity) {
            this.currentLevel += amount;
            return true;
        } else {
            return false; // Bin is full
        }
    }

    getStatus() {
        return `Bin ${this.id} (${this.type}) - Level: ${this.currentLevel}/${this.capacity}L`;
    }

    isFull() {
        return this.currentLevel >= this.capacity;
    }

    emptyBin() {
        this.currentLevel = 0;
    }
}

class WasteCategory {
    constructor(name, description, disposalMethod) {
        this.name = name;
        this.description = description;
        this.disposalMethod = disposalMethod;
    }

    getInfo() {
        return `${this.name}: ${this.description}. Disposal Method: ${this.disposalMethod}`;
    }
}

class AIWasteSorter {
    constructor() {
        this.categories = [
            new WasteCategory("Organic", "Biodegradable waste like food scraps, vegetables, etc.", "Composting"),
            new WasteCategory("Recyclable", "Materials like paper, plastic, glass, and metals.", "Recycling"),
            new WasteCategory("Hazardous", "Toxic or harmful waste like batteries, chemicals, etc.", "Special Handling"),
            new WasteCategory("General", "Non-recyclable and non-hazardous waste.", "Landfill")
        ];
    }

    categorizeWaste(wasteItem) {
        // AI-based categorization logic (simplified for this example)
        if (wasteItem.includes("food") || wasteItem.includes("vegetable")) {
            return this.categories[0]; // Organic
        } else if (wasteItem.includes("paper") || wasteItem.includes("plastic")) {
            return this.categories[1]; // Recyclable
        } else if (wasteItem.includes("battery") || wasteItem.includes("chemical")) {
            return this.categories[2]; // Hazardous
        } else {
            return this.categories[3]; // General
        }
    }
}

class ApartmentSociety {
    constructor(name) {
        this.name = name;
        this.bins = [
            new WasteBin(1, "Organic", 100),
            new WasteBin(2, "Recyclable", 150),
            new WasteBin(3, "Hazardous", 50),
            new WasteBin(4, "General", 200)
        ];
        this.wasteSorter = new AIWasteSorter();
        this.wasteLog = [];
    }

    disposeWaste(wasteItem, amount) {
        const category = this.wasteSorter.categorizeWaste(wasteItem);
        const bin = this.bins.find(b => b.type === category.name);

        if (!bin) {
            this.wasteLog.push(`Error: No bin available for ${category.name} waste.`);
            return;
        }

        if (bin.addWaste(amount)) {
            this.wasteLog.push(`Disposed ${amount}L of ${wasteItem} in ${bin.type} bin.`);
        } else {
            this.wasteLog.push(`ALERT: ${bin.type} bin is full! Cannot dispose ${wasteItem}.`);
        }
    }

    checkBinStatus() {
        console.log("\n=== Bin Status ===");
        this.bins.forEach(bin => {
            console.log(bin.getStatus());
            if (bin.isFull()) {
                console.log(`** ALERT: ${bin.type} bin is full and needs to be emptied! **`);
            }
        });
    }

    emptyAllBins() {
        this.bins.forEach(bin => bin.emptyBin());
        this.wasteLog.push("All bins have been emptied.");
    }

    showWasteLog() {
        console.log("\n=== Waste Disposal Log ===");
        this.wasteLog.forEach(entry => console.log(entry));
    }

    generateReport() {
        console.log("\n======= Waste Management Report =======");
        this.checkBinStatus();
        this.showWasteLog();
    }
}

// Predefined waste items and amounts
const wasteItems = [
    { item: "food scraps", amount: 10 },
    { item: "plastic bottles", amount: 20 },
    { item: "old batteries", amount: 5 },
    { item: "paper waste", amount: 15 },
    { item: "chemical containers", amount: 8 },
    { item: "vegetable peels", amount: 12 },
    { item: "general trash", amount: 25 }
];

// Initialize apartment society
const society = new ApartmentSociety("Green Valley Apartments");

// Simulate waste disposal
wasteItems.forEach(waste => {
    society.disposeWaste(waste.item, waste.amount);
});

// Generate final report
society.generateReport();

// Simulate emptying bins
society.emptyAllBins();
society.generateReport();