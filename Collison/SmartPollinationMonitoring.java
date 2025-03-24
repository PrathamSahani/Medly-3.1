class Bee {
    private String id;
    private boolean carryingPollen;
    private int flightDuration;
    private int age; // in days
    private int maxAge; // in days

    public Bee(String id, boolean carryingPollen, int flightDuration, int age, int maxAge) {
        this.id = id;
        this.carryingPollen = carryingPollen;
        this.flightDuration = flightDuration;
        this.age = age;
        this.maxAge = maxAge;
    }

    public String getId() {
        return id;
    }

    public boolean isCarryingPollen() {
        return carryingPollen;
    }

    public int getFlightDuration() {
        return flightDuration;
    }

    public int getAge() {
        return age;
    }

    public void incrementAge() {
        age++;
    }

    public boolean isAlive() {
        return age < maxAge;
    }
}

class Hive {
    private String hiveId;
    private int beeCount;
    private int pollenStorage;
    private int honeyStorage;
    public boolean hasDisease;
    private boolean pesticideThreat;
    private int cleanlinessLevel; // 0 to 100
    private int structuralIntegrity; // 0 to 100

    public Hive(String hiveId, int beeCount, int pollenStorage, int honeyStorage, boolean hasDisease, boolean pesticideThreat, int cleanlinessLevel, int structuralIntegrity) {
        this.hiveId = hiveId;
        this.beeCount = beeCount;
        this.pollenStorage = pollenStorage;
        this.honeyStorage = honeyStorage;
        this.hasDisease = hasDisease;
        this.pesticideThreat = pesticideThreat;
        this.cleanlinessLevel = cleanlinessLevel;
        this.structuralIntegrity = structuralIntegrity;
    }

    public String getHiveId() {
        return hiveId;
    }

    public int getBeeCount() {
        return beeCount;
    }

    public int getPollenStorage() {
        return pollenStorage;
    }

    public int getHoneyStorage() {
        return honeyStorage;
    }

    public boolean hasDisease() {
        return hasDisease;
    }

    public boolean isPesticideThreatPresent() {
        return pesticideThreat;
    }

    public int getCleanlinessLevel() {
        return cleanlinessLevel;
    }

    public int getStructuralIntegrity() {
        return structuralIntegrity;
    }

    public void cleanHive() {
        cleanlinessLevel = Math.min(100, cleanlinessLevel + 20);
    }

    public void repairHive() {
        structuralIntegrity = Math.min(100, structuralIntegrity + 30);
    }

    public void treatDisease() {
        hasDisease = false;
    }

    public void addPollen(int amount) {
        pollenStorage += amount;
    }

    public void addHoney(int amount) {
        honeyStorage += amount;
    }

    public void removePollen(int amount) {
        pollenStorage = Math.max(0, pollenStorage - amount);
    }

    public void removeHoney(int amount) {
        honeyStorage = Math.max(0, honeyStorage - amount);
    }
}

class SmartBeehiveSystem {
    private Hive hive;
    private Bee[] bees;

    public SmartBeehiveSystem(Hive hive, Bee[] bees) {
        this.hive = hive;
        this.bees = bees;
    }

    public void monitorBeeActivity() {
        int totalFlightTime = 0;
        int pollenCarryingBees = 0;

        for (Bee bee : bees) {
            if (bee.isAlive()) {
                totalFlightTime += bee.getFlightDuration();
                if (bee.isCarryingPollen()) {
                    pollenCarryingBees++;
                }
            }
        }
        System.out.println("\nBee Activity Report:");
        System.out.println("Total Bees: " + bees.length);
        System.out.println("Total Flight Duration: " + totalFlightTime + " minutes");
        System.out.println("Bees carrying pollen: " + pollenCarryingBees);
    }

    public void analyzeHiveHealth() {
        System.out.println("\nHive Health Report:");
        System.out.println("Hive ID: " + hive.getHiveId());
        System.out.println("Total Bees: " + hive.getBeeCount());
        System.out.println("Pollen Storage Level: " + hive.getPollenStorage());
        System.out.println("Honey Storage Level: " + hive.getHoneyStorage());
        System.out.println("Cleanliness Level: " + hive.getCleanlinessLevel());
        System.out.println("Structural Integrity: " + hive.getStructuralIntegrity());
        if (hive.hasDisease()) {
            System.out.println("Alert: Hive has a disease outbreak!");
        }
        if (hive.isPesticideThreatPresent()) {
            System.out.println("Warning: Pesticide threat detected near the hive!");
        }
    }

    public void predictPollinationTrends() {
        int pollenCarryingBees = 0;
        for (Bee bee : bees) {
            if (bee.isAlive() && bee.isCarryingPollen()) {
                pollenCarryingBees++;
            }
        }
        double pollinationRate = ((double) pollenCarryingBees / bees.length) * 100;
        System.out.println("\nPredictive Analysis:");
        System.out.println("Pollination Success Rate: " + pollinationRate + "%");

        if (pollinationRate < 30) {
            System.out.println("Alert: Pollination rate is critically low! Immediate intervention required.");
        } else if (pollinationRate < 60) {
            System.out.println("Caution: Pollination rate is below optimal levels.");
        } else {
            System.out.println("Status: Pollination rate is stable.");
        }
    }

    public void manageHiveMaintenance() {
        if (hive.getCleanlinessLevel() < 50) {
            System.out.println("\nPerforming hive cleaning...");
            hive.cleanHive();
            System.out.println("Cleanliness Level improved to: " + hive.getCleanlinessLevel());
        }
        if (hive.getStructuralIntegrity() < 70) {
            System.out.println("\nPerforming hive repairs...");
            hive.repairHive();
            System.out.println("Structural Integrity improved to: " + hive.getStructuralIntegrity());
        }
        if (hive.hasDisease()) {
            System.out.println("\nTreating hive disease...");
            hive.treatDisease();
            System.out.println("Disease has been treated.");
        }
    }

    public void simulateBeeAging() {
        for (Bee bee : bees) {
            bee.incrementAge();
            if (!bee.isAlive()) {
                System.out.println("Bee " + bee.getId() + " has reached the end of its lifespan.");
            }
        }
    }

    public void simulateResourceManagement() {
        int pollenCollected = 0;
        int honeyProduced = 0;

        for (Bee bee : bees) {
            if (bee.isAlive() && bee.isCarryingPollen()) {
                pollenCollected += bee.getFlightDuration() / 10; // Simplified pollen collection formula
            }
        }

        honeyProduced = pollenCollected / 2; // Simplified honey production formula

        hive.addPollen(pollenCollected);
        hive.addHoney(honeyProduced);

        System.out.println("\nResource Management Report:");
        System.out.println("Pollen Collected: " + pollenCollected);
        System.out.println("Honey Produced: " + honeyProduced);
        System.out.println("Total Pollen Storage: " + hive.getPollenStorage());
        System.out.println("Total Honey Storage: " + hive.getHoneyStorage());
    }

    public void simulateThreatAnalysis() {
        if (hive.isPesticideThreatPresent()) {
            System.out.println("\nThreat Analysis:");
            System.out.println("Pesticide threat detected! Implementing protective measures...");
            hive.removePollen(50); // Pesticide reduces pollen storage
            hive.removeHoney(30); // Pesticide reduces honey storage
            System.out.println("Pollen and Honey storage reduced due to pesticide threat.");
        }
    }

    public void simulateSeasonalEffects(String season) {
        System.out.println("\nSeasonal Effects:");
        switch (season.toLowerCase()) {
            case "spring":
                System.out.println("Spring: Increased pollen collection and bee activity.");
                hive.addPollen(100);
                hive.addHoney(50);
                break;
            case "summer":
                System.out.println("Summer: High honey production but increased disease risk.");
                hive.addHoney(100);
                hive.hasDisease = true;
                break;
            case "autumn":
                System.out.println("Autumn: Preparing for winter, reduced activity.");
                hive.removePollen(50);
                hive.removeHoney(50);
                break;
            case "winter":
                System.out.println("Winter: Low activity, relying on stored resources.");
                hive.removePollen(30);
                hive.removeHoney(30);
                break;
            default:
                System.out.println("Unknown season, no effects applied.");
        }
    }
}

public class SmartPollinationMonitoring {
    public static void main(String[] args) {
        Hive hive = new Hive("Hive-001", 500, 200, 100, false, true, 40, 60);
        Bee[] bees = new Bee[5];
        bees[0] = new Bee("B-101", true, 15, 10, 30);
        bees[1] = new Bee("B-102", false, 20, 15, 30);
        bees[2] = new Bee("B-103", true, 12, 20, 30);
        bees[3] = new Bee("B-104", false, 18, 25, 30);
        bees[4] = new Bee("B-105", true, 10, 30, 30);

        SmartBeehiveSystem system = new SmartBeehiveSystem(hive, bees);
        system.monitorBeeActivity();
        system.analyzeHiveHealth();
        system.predictPollinationTrends();
        system.manageHiveMaintenance();
        system.simulateBeeAging();
        system.simulateResourceManagement();
        system.simulateThreatAnalysis();
        system.simulateSeasonalEffects("spring");
    }
}