// Smart Window class that adjusts transparency based on sunlight intensity
class SolarWindow {
    public String id;
    public int transparency; // 0 (opaque) to 100 (fully transparent)
    public int sunlightIntensity;
    public int energyConsumption;
    public int solarPowerGenerated;
    public int energyStored; // Energy stored in the window's battery

    public SolarWindow(String id, int initialSunlight) {
        this.id = id;
        this.sunlightIntensity = initialSunlight;
        this.energyStored = 0;
        adjustTransparency();
        calculateSolarEnergy();
    }

    public void adjustTransparency() {
        if (sunlightIntensity > 80) {
            transparency = 30; // Very bright -> window darkens
        } else if (sunlightIntensity > 50) {
            transparency = 60; // Moderate brightness
        } else {
            transparency = 90; // Low brightness -> window is mostly clear
        }
    }

    public void calculateSolarEnergy() {
        solarPowerGenerated = (100 - transparency) * 2;
        energyConsumption = transparency / 2;
        energyStored += solarPowerGenerated - energyConsumption;
        if (energyStored < 0) energyStored = 0; // Prevent negative energy
    }

    public void updateSunlight(int newIntensity) {
        this.sunlightIntensity = newIntensity;
        adjustTransparency();
        calculateSolarEnergy();
    }

    public int getEnergyStored() {
        return energyStored;
    }

    public void displayStatus() {
        System.out.println("Window ID: " + id);
        System.out.println("Sunlight Intensity: " + sunlightIntensity);
        System.out.println("Transparency: " + transparency + "%");
        System.out.println("Solar Power Generated: " + solarPowerGenerated + "W");
        System.out.println("Energy Consumption: " + energyConsumption + "W");
        System.out.println("Energy Stored: " + energyStored + "W");
        System.out.println("-----------------------------------");
    }
}

// Tree-like Canopy class providing natural shading
class TreeCanopy {
    public String id;
    public int shadeLevel; // 0 (no shade) to 100 (full shade)
    public int leafDensity;
    public int growthRate; // Simulates the growth of the tree over time

    public TreeCanopy(String id, int density) {
        this.id = id;
        this.leafDensity = density;
        this.growthRate = 5; // Default growth rate
        adjustShade();
    }

    public void adjustShade() {
        if (leafDensity > 80) {
            shadeLevel = 80;
        } else if (leafDensity > 50) {
            shadeLevel = 50;
        } else {
            shadeLevel = 20;
        }
    }

    public void updateDensity(int newDensity) {
        this.leafDensity = newDensity;
        adjustShade();
    }

    public void grow() {
        leafDensity += growthRate;
        if (leafDensity > 100) leafDensity = 100;
        adjustShade();
    }

    public int getShadeLevel() {
        return shadeLevel;
    }

    public void displayStatus() {
        System.out.println("Tree Canopy ID: " + id);
        System.out.println("Leaf Density: " + leafDensity + "%");
        System.out.println("Shade Level: " + shadeLevel + "%");
        System.out.println("Growth Rate: " + growthRate + "% per cycle");
        System.out.println("-----------------------------------");
    }
}

// Building class integrating windows and tree canopies
class Building {
    public String name;
    public SolarWindow[] windows;
    public TreeCanopy[] canopies;
    public int totalEnergyStored; // Total energy stored in the building

    public Building(String name, SolarWindow[] windows, TreeCanopy[] canopies) {
        this.name = name;
        this.windows = windows;
        this.canopies = canopies;
        this.totalEnergyStored = 0;
    }

    public void adjustWindowsWithShade() {
        for (SolarWindow window : windows) {
            int totalShade = 0;
            for (TreeCanopy canopy : canopies) {
                totalShade += canopy.getShadeLevel();
            }
            int adjustedSunlight = window.sunlightIntensity - (totalShade / canopies.length);
            if (adjustedSunlight < 0) adjustedSunlight = 0;
            window.updateSunlight(adjustedSunlight);
        }
    }

    public void calculateTotalEnergy() {
        totalEnergyStored = 0;
        for (SolarWindow window : windows) {
            totalEnergyStored += window.getEnergyStored();
        }
    }

    public void growCanopies() {
        for (TreeCanopy canopy : canopies) {
            canopy.grow();
        }
    }

    public void displayBuildingStatus() {
        System.out.println("Building: " + name);
        System.out.println("===================================");
        for (SolarWindow window : windows) {
            window.displayStatus();
        }
        for (TreeCanopy canopy : canopies) {
            canopy.displayStatus();
        }
        System.out.println("Total Energy Stored in Building: " + totalEnergyStored + "W");
        System.out.println("===================================");
    }
}

// Centralized control system for managing multiple buildings
class SolarControlSystem {
    public Building[] buildings;
    public int systemEnergyStored; // Total energy stored in the entire system

    public SolarControlSystem(Building[] buildings) {
        this.buildings = buildings;
        this.systemEnergyStored = 0;
    }

    public void updateAllWindows() {
        for (Building building : buildings) {
            building.adjustWindowsWithShade();
        }
    }

    public void growAllCanopies() {
        for (Building building : buildings) {
            building.growCanopies();
        }
    }

    public void calculateSystemEnergy() {
        systemEnergyStored = 0;
        for (Building building : buildings) {
            building.calculateTotalEnergy();
            systemEnergyStored += building.totalEnergyStored;
        }
    }

    public void displaySystemStatus() {
        System.out.println("Solar Control System Status");
        System.out.println("===================================");
        for (Building building : buildings) {
            building.displayBuildingStatus();
        }
        System.out.println("Total Energy Stored in System: " + systemEnergyStored + "W");
        System.out.println("===================================");
    }
}

// Main class to simulate the system
public class SmartWindowsSimulation {
    public static void main(String[] args) {
        // Create Windows
        SolarWindow w1 = new SolarWindow("W1", 90);
        SolarWindow w2 = new SolarWindow("W2", 75);
        SolarWindow w3 = new SolarWindow("W3", 60);
        SolarWindow w4 = new SolarWindow("W4", 45);
        SolarWindow w5 = new SolarWindow("W5", 30);

        // Create Canopies
        TreeCanopy t1 = new TreeCanopy("T1", 85);
        TreeCanopy t2 = new TreeCanopy("T2", 65);
        TreeCanopy t3 = new TreeCanopy("T3", 40);

        // Assign to Buildings
        Building building1 = new Building("Office Tower", new SolarWindow[]{w1, w2}, new TreeCanopy[]{t1, t2});
        Building building2 = new Building("Home Complex", new SolarWindow[]{w3, w4, w5}, new TreeCanopy[]{t3});

        // Create Control System
        SolarControlSystem controlSystem = new SolarControlSystem(new Building[]{building1, building2});

        // Display Initial Status
        System.out.println("INITIAL STATUS:");
        controlSystem.displaySystemStatus();

        // Update Windows based on Canopy Shade
        controlSystem.updateAllWindows();

        // Display Updated Status
        System.out.println("UPDATED STATUS AFTER CANOPY ADJUSTMENT:");
        controlSystem.displaySystemStatus();

        // Simulate growth of canopies and recalculate energy
        controlSystem.growAllCanopies();
        controlSystem.updateAllWindows();
        controlSystem.calculateSystemEnergy();

        // Display Final Status
        System.out.println("FINAL STATUS AFTER CANOPY GROWTH:");
        controlSystem.displaySystemStatus();
    }
}