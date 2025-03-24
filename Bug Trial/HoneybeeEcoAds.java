import java.util.ArrayList;
import java.util.List;

class EcoAdvertising {
    // Base class representing eco-friendly advertising methods
    void display() {
        System.out.println("Launching an Eco-Friendly Advertising Campaign...");
    }
}

class SeedPaperBillboard extends EcoAdvertising {
    private int billboardCount;
    private List<String> plantTypes;

    SeedPaperBillboard(int count, List<String> plantTypes) {
        this.billboardCount = count;
        this.plantTypes = plantTypes;
    }

    void growPollinatorPlants() {
        System.out.println("\n--- Seed-Paper Billboards Campaign ---");
        System.out.println("Number of billboards: " + billboardCount);
        System.out.println("After advertisement use, these billboards grow into pollinator plants!");
        for (int i = 1; i <= billboardCount; i++) {
            String plantType = plantTypes.get((i - 1) % plantTypes.size());
            System.out.println("Billboard " + i + " is turning into a " + plantType + " plant.");
        }
    }
}

class HoneyScentedAds extends EcoAdvertising {
    private int storeCount;
    private List<String> storeLocations;

    HoneyScentedAds(int count, List<String> locations) {
        this.storeCount = count;
        this.storeLocations = locations;
    }

    void attractConsumers() {
        System.out.println("\n--- Honey-Scented Advertising Campaign ---");
        System.out.println("Number of stores with scented ads: " + storeCount);
        for (int i = 1; i <= storeCount; i++) {
            System.out.println("Store " + i + " at " + storeLocations.get(i - 1) + ": Customers are drawn to honey-scented ad displays.");
        }
    }
}

class AIDroneSwarm extends EcoAdvertising {
    private int droneCount;
    private String brandName;
    private List<String> droneIDs;

    AIDroneSwarm(int count, String brand) {
        this.droneCount = count;
        this.brandName = brand;
        this.droneIDs = new ArrayList<>();
        for (int i = 1; i <= count; i++) {
            droneIDs.add("DRONE-" + i);
        }
    }

    void formLogo() {
        System.out.println("\n--- AI Drone Swarm Brand Formation ---");
        System.out.println("Deploying " + droneCount + " AI-driven drone bees to form brand logo: " + brandName);
        for (String droneID : droneIDs) {
            System.out.println("Drone " + droneID + " is aligning to form part of the logo...");
        }
        System.out.println("Brand logo successfully formed in the sky!");
    }
}

class ARHoneybeeAds extends EcoAdvertising {
    private int adCount;
    private List<String> adLocations;

    ARHoneybeeAds(int count, List<String> locations) {
        this.adCount = count;
        this.adLocations = locations;
    }

    void educateConsumers() {
        System.out.println("\n--- Augmented Reality (AR) Honeybee Ads ---");
        System.out.println("Number of AR ads installed: " + adCount);
        for (int i = 1; i <= adCount; i++) {
            System.out.println("AR Ad " + i + " at " + adLocations.get(i - 1) + " is educating customers about sustainability.");
        }
    }
}

class AdoptABeeCampaign extends EcoAdvertising {
    private int interactions;
    private List<String> adopterNames;

    AdoptABeeCampaign(int count, List<String> names) {
        this.interactions = count;
        this.adopterNames = names;
    }

    void donateForConservation() {
        int donationAmount = interactions * 5;
        System.out.println("\n--- Adopt-a-Bee Conservation Campaign ---");
        System.out.println("Total ad interactions: " + interactions);
        System.out.println("Each interaction contributes $5 to bee conservation.");
        System.out.println("Total donation: $" + donationAmount);
        System.out.println("Thank you to our adopters:");
        for (String name : adopterNames) {
            System.out.println("- " + name);
        }
    }
}

class CampaignManager {
    private List<EcoAdvertising> campaigns;

    CampaignManager() {
        this.campaigns = new ArrayList<>();
    }

    void addCampaign(EcoAdvertising campaign) {
        campaigns.add(campaign);
    }

    void executeCampaigns() {
        System.out.println("\n=== Executing All Campaigns ===");
        for (EcoAdvertising campaign : campaigns) {
            campaign.display();
            if (campaign instanceof SeedPaperBillboard) {
                ((SeedPaperBillboard) campaign).growPollinatorPlants();
            } else if (campaign instanceof HoneyScentedAds) {
                ((HoneyScentedAds) campaign).attractConsumers();
            } else if (campaign instanceof AIDroneSwarm) {
                ((AIDroneSwarm) campaign).formLogo();
            } else if (campaign instanceof ARHoneybeeAds) {
                ((ARHoneybeeAds) campaign).educateConsumers();
            } else if (campaign instanceof AdoptABeeCampaign) {
                ((AdoptABeeCampaign) campaign).donateForConservation();
            }
        }
    }
}

public class HoneybeeEcoAds {
    public static void main(String[] args) {
        System.out.println("==========================================");
        System.out.println(" Welcome to the Honeybee Eco-Advertising ");
        System.out.println("==========================================");

        CampaignManager manager = new CampaignManager();

        List<String> plantTypes = List.of("Sunflower", "Lavender", "Wildflower", "Clover", "Daisy");
        SeedPaperBillboard billboards = new SeedPaperBillboard(5, plantTypes);
        manager.addCampaign(billboards);

        List<String> storeLocations = List.of("New York", "Los Angeles", "Chicago");
        HoneyScentedAds scentedAds = new HoneyScentedAds(3, storeLocations);
        manager.addCampaign(scentedAds);

        AIDroneSwarm droneSwarm = new AIDroneSwarm(10, "EcoBee Brand");
        manager.addCampaign(droneSwarm);

        List<String> adLocations = List.of("Mall", "Park", "Supermarket", "Airport");
        ARHoneybeeAds arAds = new ARHoneybeeAds(4, adLocations);
        manager.addCampaign(arAds);

        List<String> adopterNames = List.of("Alice", "Bob", "Charlie", "Diana", "Eve");
        AdoptABeeCampaign adoptBee = new AdoptABeeCampaign(20, adopterNames);
        manager.addCampaign(adoptBee);

        manager.executeCampaigns();

    }
}