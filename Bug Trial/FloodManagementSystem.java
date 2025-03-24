import java.util.*;

class RiverData {
    String riverName;
    double waterLevel; // in meters
    double rainfall; // in mm
    double upstreamFlow; // in cubic meters per second
    double soilMoisture; // in percentage
    double temperature; // in Celsius
    List<Double> historicalWaterLevels;

    RiverData(String riverName, double waterLevel, double rainfall, double upstreamFlow, double soilMoisture, double temperature, List<Double> historicalWaterLevels) {
        this.riverName = riverName;
        this.waterLevel = waterLevel;
        this.rainfall = rainfall;
        this.upstreamFlow = upstreamFlow;
        this.soilMoisture = soilMoisture;
        this.temperature = temperature;
        this.historicalWaterLevels = historicalWaterLevels;
    }
}

class FloodPredictionSystem {
    List<RiverData> riverDatabase;

    FloodPredictionSystem() {
        riverDatabase = new ArrayList<>();
        loadRiverData();
    }

    private void loadRiverData() {
        // Simulated Data (Static)
        riverDatabase.add(new RiverData("Ganga", 7.5, 60, 5000, 85.0, 28.0, Arrays.asList(7.0, 7.2, 7.4, 7.3, 7.5)));
        riverDatabase.add(new RiverData("Yamuna", 6.2, 45, 4200, 78.0, 30.0, Arrays.asList(6.0, 6.1, 6.2, 6.1, 6.2)));
        riverDatabase.add(new RiverData("Brahmaputra", 8.1, 75, 6000, 90.0, 26.0, Arrays.asList(7.8, 7.9, 8.0, 8.1, 8.2)));
        riverDatabase.add(new RiverData("Krishna", 5.8, 50, 3800, 70.0, 32.0, Arrays.asList(5.7, 5.8, 5.9, 5.8, 5.7)));
        riverDatabase.add(new RiverData("Godavari", 7.0, 55, 4500, 80.0, 29.0, Arrays.asList(6.8, 6.9, 7.0, 7.1, 7.0)));
    }

    public String predictFlood(RiverData data) {
        double riskScore = (data.waterLevel * 0.3) + (data.rainfall * 0.2) + (data.upstreamFlow * 0.2) + (data.soilMoisture * 0.2) + (data.temperature * 0.1);
        
        if (riskScore > 8000) return "SEVERE FLOOD WARNING!";
        if (riskScore > 6000) return "HIGH FLOOD RISK!";
        if (riskScore > 4000) return "MODERATE RISK!";
        return "LOW RISK - SAFE";
    }

    public void analyzeFloodRisk() {
        System.out.println("---- Flood Prediction Analysis ----");
        for (RiverData data : riverDatabase) {
            String risk = predictFlood(data);
            System.out.println("River: " + data.riverName + " | Risk Level: " + risk);
        }
    }

    public void historicalDataAnalysis() {
        System.out.println("\n---- Historical Water Level Analysis ----");
        for (RiverData data : riverDatabase) {
            double average = data.historicalWaterLevels.stream().mapToDouble(Double::doubleValue).average().orElse(0.0);
            double max = Collections.max(data.historicalWaterLevels);
            double min = Collections.min(data.historicalWaterLevels);
            System.out.println("River: " + data.riverName + " | Avg Water Level: " + average + " | Max: " + max + " | Min: " + min);
        }
    }

    public void simulateFloodScenario() {
        System.out.println("\n---- Flood Simulation ----");
        for (RiverData data : riverDatabase) {
            double simulatedWaterLevel = data.waterLevel + (data.rainfall * 0.1) + (data.upstreamFlow * 0.01);
            System.out.println("River: " + data.riverName + " | Simulated Water Level: " + simulatedWaterLevel);
        }
    }
}

class EvacuationPlanner {
    private Map<String, List<String>> evacuationRoutes;

    EvacuationPlanner() {
        evacuationRoutes = new HashMap<>();
        loadRoutes();
    }

    private void loadRoutes() {
        evacuationRoutes.put("Ganga", Arrays.asList("Route A -> Safe Zone 1", "Route B -> Safe Zone 2"));
        evacuationRoutes.put("Yamuna", Arrays.asList("Route C -> Safe Zone 3", "Route D -> Safe Zone 4"));
        evacuationRoutes.put("Brahmaputra", Arrays.asList("Route E -> Safe Zone 5", "Route F -> Safe Zone 6"));
        evacuationRoutes.put("Krishna", Arrays.asList("Route G -> Safe Zone 7", "Route H -> Safe Zone 8"));
        evacuationRoutes.put("Godavari", Arrays.asList("Route I -> Safe Zone 9", "Route J -> Safe Zone 10"));
    }

    public void displayEvacuationPlan() {
        System.out.println("\n---- Evacuation Routes ----");
        for (Map.Entry<String, List<String>> entry : evacuationRoutes.entrySet()) {
            System.out.println("River: " + entry.getKey());
            for (String route : entry.getValue()) {
                System.out.println("   - " + route);
            }
        }
    }

    public void optimizeEvacuationPlan(FloodPredictionSystem fps) {
        System.out.println("\n---- Optimized Evacuation Plan ----");
        for (RiverData data : fps.riverDatabase) {
            String risk = fps.predictFlood(data);
            if (risk.equals("SEVERE FLOOD WARNING!")) {
                System.out.println("River: " + data.riverName + " | Priority: HIGH | Additional Routes Added");
                evacuationRoutes.get(data.riverName).add("Emergency Route -> Safe Zone X");
            }
        }
    }
}

class AlertSystem {
    private Map<String, String> alerts;

    AlertSystem() {
        alerts = new HashMap<>();
    }

    public void generateAlerts(FloodPredictionSystem fps) {
        System.out.println("\n---- Flood Alerts ----");
        for (RiverData data : fps.riverDatabase) {
            String alertMessage = getAlertMessage(data);
            alerts.put(data.riverName, alertMessage);
            System.out.println("Alert for " + data.riverName + ": " + alertMessage);
        }
    }

    private String getAlertMessage(RiverData data) {
        double waterLevel = data.waterLevel;
        if (waterLevel > 7.5) return "EVACUATE IMMEDIATELY!";
        if (waterLevel > 6.0) return "PREPARE FOR POSSIBLE FLOOD!";
        return "NO IMMEDIATE DANGER";
    }
}

class ResourceManager {
    private Map<String, Integer> resources;

    ResourceManager() {
        resources = new HashMap<>();
        allocateResources();
    }

    private void allocateResources() {
        resources.put("Medical Kits", 500);
        resources.put("Food Packs", 1000);
        resources.put("Water Bottles", 2000);
        resources.put("Rescue Boats", 50);
        resources.put("Shelter Tents", 300);
    }

    public void optimizeResources(FloodPredictionSystem fps) {
        System.out.println("\n---- Resource Allocation ----");
        for (RiverData data : fps.riverDatabase) {
            String risk = fps.predictFlood(data);
            int medicalKits = risk.equals("SEVERE FLOOD WARNING!") ? 200 : 100;
            int foodPacks = risk.equals("SEVERE FLOOD WARNING!") ? 500 : 250;
            int waterBottles = risk.equals("SEVERE FLOOD WARNING!") ? 1000 : 500;
            int rescueBoats = risk.equals("SEVERE FLOOD WARNING!") ? 20 : 10;
            int shelterTents = risk.equals("SEVERE FLOOD WARNING!") ? 100 : 50;

            System.out.println("River: " + data.riverName + " | Risk: " + risk);
            System.out.println("   - Medical Kits: " + medicalKits);
            System.out.println("   - Food Packs: " + foodPacks);
            System.out.println("   - Water Bottles: " + waterBottles);
            System.out.println("   - Rescue Boats: " + rescueBoats);
            System.out.println("   - Shelter Tents: " + shelterTents);
        }
    }

    public void redistributeResources(FloodPredictionSystem fps) {
        System.out.println("\n---- Resource Redistribution ----");
        for (RiverData data : fps.riverDatabase) {
            String risk = fps.predictFlood(data);
            if (risk.equals("SEVERE FLOOD WARNING!")) {
                resources.put("Medical Kits", resources.get("Medical Kits") - 100);
                resources.put("Food Packs", resources.get("Food Packs") - 250);
                resources.put("Water Bottles", resources.get("Water Bottles") - 500);
                resources.put("Rescue Boats", resources.get("Rescue Boats") - 10);
                resources.put("Shelter Tents", resources.get("Shelter Tents") - 50);
                System.out.println("Resources redistributed for " + data.riverName);
            }
        }
    }
}

public class FloodManagementSystem {
    public static void main(String[] args) {
        System.out.println("====== SMART FLOOD MANAGEMENT SYSTEM ======\n");

        FloodPredictionSystem fps = new FloodPredictionSystem();
        fps.analyzeFloodRisk();
        fps.historicalDataAnalysis();
        fps.simulateFloodScenario();

        EvacuationPlanner ep = new EvacuationPlanner();
        ep.displayEvacuationPlan();
        ep.optimizeEvacuationPlan(fps);

        AlertSystem as = new AlertSystem();
        as.generateAlerts(fps);

        ResourceManager rm = new ResourceManager();
        rm.optimizeResources(fps);
        rm.redistributeResources(fps);
        
        System.out.println("\n====== SYSTEM ANALYSIS COMPLETE ======");
    }
}