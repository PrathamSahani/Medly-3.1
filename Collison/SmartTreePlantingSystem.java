import java.util.ArrayList;
import java.util.List;
import java.util.HashMap;
import java.util.Map;

class Location {
    private String name;
    private int temperature;
    private int greenCover;
    private int populationDensity;
    private boolean isIndustrial;
    private int airQualityIndex;
    private int waterAvailability;

    public Location(String name, int temperature, int greenCover, int populationDensity, boolean isIndustrial, int airQualityIndex, int waterAvailability) {
        this.name = name;
        this.temperature = temperature;
        this.greenCover = greenCover;
        this.populationDensity = populationDensity;
        this.isIndustrial = isIndustrial;
        this.airQualityIndex = airQualityIndex;
        this.waterAvailability = waterAvailability;
    }

    public String getName() {
        return name;
    }

    public int getTemperature() {
        return temperature;
    }

    public int getGreenCover() {
        return greenCover;
    }

    public int getPopulationDensity() {
        return populationDensity;
    }

    public boolean isIndustrial() {
        return isIndustrial;
    }

    public int getAirQualityIndex() {
        return airQualityIndex;
    }

    public int getWaterAvailability() {
        return waterAvailability;
    }

    public void updateGreenCover(int value) {
        this.greenCover += value;
    }

    public void updateTemperature(int value) {
        this.temperature -= value;
    }

    public void updateAirQualityIndex(int value) {
        this.airQualityIndex -= value;
    }

    public void updateWaterAvailability(int value) {
        this.waterAvailability -= value;
    }
}

class TreeSpecies {
    private String name;
    private int coolingEffect;
    private boolean suitableForIndustrial;
    private int greenCoverIncrease;
    private int waterRequirement;
    private int airQualityImprovement;

    public TreeSpecies(String name, int coolingEffect, boolean suitableForIndustrial, int greenCoverIncrease, int waterRequirement, int airQualityImprovement) {
        this.name = name;
        this.coolingEffect = coolingEffect;
        this.suitableForIndustrial = suitableForIndustrial;
        this.greenCoverIncrease = greenCoverIncrease;
        this.waterRequirement = waterRequirement;
        this.airQualityImprovement = airQualityImprovement;
    }

    public String getName() {
        return name;
    }

    public int getCoolingEffect() {
        return coolingEffect;
    }

    public boolean isSuitableForIndustrial() {
        return suitableForIndustrial;
    }

    public int getGreenCoverIncrease() {
        return greenCoverIncrease;
    }

    public int getWaterRequirement() {
        return waterRequirement;
    }

    public int getAirQualityImprovement() {
        return airQualityImprovement;
    }
}

class AIPlanner {
    private List<Location> locations;
    private List<TreeSpecies> treeSpecies;
    private Map<String, Integer> speciesPlantingCount;

    public AIPlanner(List<Location> locations, List<TreeSpecies> treeSpecies) {
        this.locations = locations;
        this.treeSpecies = treeSpecies;
        this.speciesPlantingCount = new HashMap<>();
    }

    public void analyzeAndSuggestPlanting() {
        System.out.println("Analyzing urban heat zones and suggesting optimal tree planting...");
        for (Location loc : locations) {
            System.out.println("\nLocation: " + loc.getName());
            if (loc.getGreenCover() < 30 && loc.getTemperature() > 35) {
                TreeSpecies bestTree = selectBestTree(loc);
                if (bestTree != null) {
                    plantTree(loc, bestTree);
                } else {
                    System.out.println("No suitable tree found for this location.");
                }
            } else {
                System.out.println("This location does not require additional tree planting.");
            }
        }
        generatePlantingReport();
    }

    private TreeSpecies selectBestTree(Location loc) {
        TreeSpecies bestTree = null;
        int maxScore = 0;

        for (TreeSpecies tree : treeSpecies) {
            if (loc.isIndustrial() && !tree.isSuitableForIndustrial()) {
                continue;
            }
            if (loc.getWaterAvailability() < tree.getWaterRequirement()) {
                continue;
            }
            int score = calculateTreeScore(loc, tree);
            if (score > maxScore) {
                maxScore = score;
                bestTree = tree;
            }
        }
        return bestTree;
    }

    private int calculateTreeScore(Location loc, TreeSpecies tree) {
        int score = 0;
        score += tree.getCoolingEffect() * 2;
        score += tree.getAirQualityImprovement();
        score += (100 - loc.getGreenCover()) / 10;
        score -= tree.getWaterRequirement() / 5;
        return score;
    }

    private void plantTree(Location loc, TreeSpecies tree) {
        System.out.println("Planting " + tree.getName() + " at " + loc.getName());
        loc.updateGreenCover(tree.getGreenCoverIncrease());
        loc.updateTemperature(tree.getCoolingEffect());
        loc.updateAirQualityIndex(tree.getAirQualityImprovement());
        loc.updateWaterAvailability(tree.getWaterRequirement());
        System.out.println("Updated Green Cover: " + loc.getGreenCover() + "%");
        System.out.println("Updated Temperature: " + loc.getTemperature() + "°C");
        System.out.println("Updated Air Quality Index: " + loc.getAirQualityIndex());
        System.out.println("Updated Water Availability: " + loc.getWaterAvailability() + " units");

        speciesPlantingCount.put(tree.getName(), speciesPlantingCount.getOrDefault(tree.getName(), 0) + 1);
    }

    private void generatePlantingReport() {
        System.out.println("\nTree Planting Report:");
        for (Map.Entry<String, Integer> entry : speciesPlantingCount.entrySet()) {
            System.out.println(entry.getKey() + ": " + entry.getValue() + " trees planted");
        }
    }
}

class HeatWavePredictor {
    private List<Location> locations;

    public HeatWavePredictor(List<Location> locations) {
        this.locations = locations;
    }

    public void predictHeatWaves() {
        System.out.println("\nPredicting heat waves for the next 7 days...");
        for (Location loc : locations) {
            int predictedTemperature = loc.getTemperature() + (int)(Math.sqrt(loc.getPopulationDensity()) / 10);
            System.out.println(loc.getName() + ": Predicted Temperature = " + predictedTemperature + "°C");
            if (predictedTemperature > 40) {
                System.out.println("Warning: Heat wave predicted in " + loc.getName());
            }
        }
    }
}

class UrbanHeatMap {
    private List<Location> locations;

    public UrbanHeatMap(List<Location> locations) {
        this.locations = locations;
    }

    public void generateHeatMap() {
        System.out.println("\nGenerating Urban Heat Map...");
        for (Location loc : locations) {
            int heatIndex = loc.getTemperature() + (loc.getPopulationDensity() / 100) - (loc.getGreenCover() / 5);
            System.out.println(loc.getName() + ": Heat Index = " + heatIndex);
        }
    }
}

public class SmartTreePlantingSystem {
    public static void main(String[] args) {
        List<Location> locations = new ArrayList<>();
        locations.add(new Location("Downtown", 40, 15, 5000, false, 120, 1000));
        locations.add(new Location("Industrial Park", 45, 10, 2000, true, 150, 800));
        locations.add(new Location("Suburban Area", 38, 20, 3000, false, 100, 1200));
        locations.add(new Location("Urban Center", 42, 25, 4500, false, 110, 900));
        locations.add(new Location("Tech Hub", 39, 28, 4000, false, 95, 1100));

        List<TreeSpecies> trees = new ArrayList<>();
        trees.add(new TreeSpecies("Oak", 5, false, 10, 50, 10));
        trees.add(new TreeSpecies("Pine", 4, true, 12, 40, 8));
        trees.add(new TreeSpecies("Maple", 6, false, 15, 60, 12));
        trees.add(new TreeSpecies("Banyan", 7, false, 20, 70, 15));
        trees.add(new TreeSpecies("Eucalyptus", 3, true, 8, 30, 5));

        AIPlanner planner = new AIPlanner(locations, trees);
        planner.analyzeAndSuggestPlanting();

        HeatWavePredictor predictor = new HeatWavePredictor(locations);
        predictor.predictHeatWaves();

        UrbanHeatMap heatMap = new UrbanHeatMap(locations);
        heatMap.generateHeatMap();
    }
}