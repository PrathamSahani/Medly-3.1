import java.util.ArrayList;
import java.util.List;

// Class representing a food sample with AI-powered analysis
class FoodSample {
    public String vendorName;
    public String foodType;
    public int bacteriaLevel;
    public int hygieneScore;
    public int freshnessScore;
    public int temperature;
    public boolean crossContaminationDetected;
    public String contaminationLevel;
    public String overallStatus;

    // Constructor
    public FoodSample(String vendorName, String foodType, int bacteriaLevel, int hygieneScore, int freshnessScore, int temperature, boolean crossContaminationDetected) {
        this.vendorName = vendorName;
        this.foodType = foodType;
        this.bacteriaLevel = bacteriaLevel;
        this.hygieneScore = hygieneScore;
        this.freshnessScore = freshnessScore;
        this.temperature = temperature;
        this.crossContaminationDetected = crossContaminationDetected;
        analyzeSample();
    }

    // AI-powered sample analysis
    public void analyzeSample() {
        if (bacteriaLevel > 80 || crossContaminationDetected || temperature > 50) {
            contaminationLevel = "Critical";
        } else if (bacteriaLevel > 50) {
            contaminationLevel = "High";
        } else if (bacteriaLevel > 30) {
            contaminationLevel = "Moderate";
        } else {
            contaminationLevel = "Low";
        }

        int totalScore = hygieneScore + freshnessScore - (crossContaminationDetected ? 20 : 0);
        if (totalScore > 170) {
            overallStatus = "Excellent";
        } else if (totalScore > 120) {
            overallStatus = "Good";
        } else if (totalScore > 80) {
            overallStatus = "Average";
        } else {
            overallStatus = "Poor";
        }
    }

    // Display report with AI insights
    public void displayReport() {
        System.out.println("-------------------------------------------------");
        System.out.println("Vendor: " + vendorName);
        System.out.println("Food Type: " + foodType);
        System.out.println("Bacteria Level: " + bacteriaLevel + "%");
        System.out.println("Hygiene Score: " + hygieneScore + "/100");
        System.out.println("Freshness Score: " + freshnessScore + "/100");
        System.out.println("Temperature: " + temperature + "°C");
        System.out.println("Cross Contamination Detected: " + (crossContaminationDetected ? "Yes" : "No"));
        System.out.println("Contamination Level: " + contaminationLevel);
        System.out.println("Overall Hygiene Status: " + overallStatus);
        System.out.println("-------------------------------------------------");
    }

    // Get vendor hygiene details for blockchain tracking
    public String getVendorRecord() {
        return vendorName + " | " + foodType + " | " + bacteriaLevel + "% | " + hygieneScore + " | " + freshnessScore + " | " + overallStatus + " | " + (crossContaminationDetected ? "Contaminated" : "Safe");
    }

    public String getVendorName() {
        return vendorName;
    }

    public String getOverallStatus() {
        return overallStatus;
    }
}

// Blockchain Node to store hygiene records
class BlockchainNode {
    String record;
    BlockchainNode next;

    public BlockchainNode(String record) {
        this.record = record;
        this.next = null;
    }
}

// Blockchain-based hygiene tracking
class HygieneBlockchain {
    public BlockchainNode head;

    // Add hygiene record to blockchain
    public void addRecord(String record) {
        BlockchainNode newNode = new BlockchainNode(record);
        if (head == null) {
            head = newNode;
        } else {
            BlockchainNode temp = head;
            while (temp.next != null) {
                temp = temp.next;
            }
            temp.next = newNode;
        }
    }

    // Display all hygiene records
    public void displayBlockchain() {
        System.out.println("\n======= Blockchain Hygiene Records =======");
        BlockchainNode temp = head;
        while (temp != null) {
            System.out.println(temp.record);
            temp = temp.next;
        }
        System.out.println("=========================================\n");
    }
}

// AI Scanner to evaluate food vendors
class AIScanner {
    public List<FoodSample> samples = new ArrayList<>();
    public HygieneBlockchain blockchain = new HygieneBlockchain();

    // AI-powered anomaly detection for vendors
    public void detectAnomalies() {
        System.out.println("\n====== AI Anomaly Detection Report ======");
        for (FoodSample sample : samples) {
            if (sample.getOverallStatus().equals("Poor") || sample.getOverallStatus().equals("Critical")) {
                System.out.println("⚠ ALERT: Vendor " + sample.getVendorName() + " has consistent poor hygiene records. Immediate inspection required.");
            }
        }
        System.out.println("=========================================\n");
    }

    // AI-Powered Compliance Check
    public void checkRegulatoryCompliance() {
        System.out.println("\n====== AI Compliance Report ======");
        for (FoodSample sample : samples) {
            if (sample.getOverallStatus().equals("Poor") || sample.getOverallStatus().equals("Critical")) {
                System.out.println("Vendor " + sample.getVendorName() + " is in violation of hygiene standards!");
            } else {
                System.out.println("Vendor " + sample.getVendorName() + " meets hygiene standards.");
            }
        }
        System.out.println("=================================\n");
    }

    // AI-powered food scanning process
    public void processFoodSamples() {
        System.out.println("\nAI Scanning Street Food Vendors for Hygiene...\n");

        samples.add(new FoodSample("Vendor A", "Tacos", 25, 85, 90, 35, false));
        samples.add(new FoodSample("Vendor B", "Hot Dog", 60, 70, 75, 45, true));
        samples.add(new FoodSample("Vendor C", "Burger", 18, 95, 95, 30, false));
        samples.add(new FoodSample("Vendor D", "Pizza", 90, 50, 40, 55, true));
        samples.add(new FoodSample("Vendor E", "Sushi", 35, 80, 85, 25, false));
        samples.add(new FoodSample("Vendor F", "Noodles", 75, 65, 55, 50, true));

        for (FoodSample sample : samples) {
            sample.displayReport();
            blockchain.addRecord(sample.getVendorRecord());
        }

        detectAnomalies();
        checkRegulatoryCompliance();
        blockchain.displayBlockchain();
    }
}

// AI Image Scanner for Contamination Detection
class AIImageScanner {
    // Simulating image scanning for contamination
    public void scanFoodImage(String vendorName, String foodType) {
        System.out.println("AI Image Scanner: Analyzing " + foodType + " from " + vendorName + " for visual contamination...");
        System.out.println(" No visible mold or unusual discoloration detected.");
        System.out.println("No foreign objects found in the food.");
        System.out.println("AI Image Scan Result: PASSED");
        System.out.println("----------------------------------------");
    }
}

// Main Application
public class AIStreetFoodScanner {
    public static void main(String[] args) {
        AIScanner scanner = new AIScanner();
        scanner.processFoodSamples();

        // AI Image Scanning for additional verification
        AIImageScanner imageScanner = new AIImageScanner();
        imageScanner.scanFoodImage("Vendor A", "Tacos");
        imageScanner.scanFoodImage("Vendor B", "Hot Dog");
        imageScanner.scanFoodImage("Vendor D", "Pizza");
    }
}
