import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;

// Class representing a honey sample
class HoneySample {
    private String sampleID;
    private String source;
    private double glucoseLevel;
    private double fructoseLevel;
    private double sucroseLevel;
    private double moistureContent;
    private boolean isAuthentic;

    public HoneySample(String sampleID, String source, double glucose, double fructose, double sucrose, double moisture) {
        this.sampleID = sampleID;
        this.source = source;
        this.glucoseLevel = glucose;
        this.fructoseLevel = fructose;
        this.sucroseLevel = sucrose;
        this.moistureContent = moisture;
        this.isAuthentic = analyzePurity();
    }

    private boolean analyzePurity() {
        return (glucoseLevel >= 30 && glucoseLevel <= 40) &&
               (fructoseLevel >= 38 && fructoseLevel <= 45) &&
               (sucroseLevel < 5) &&
               (moistureContent >= 14 && moistureContent <= 18);
    }

    public boolean isAuthentic() {
        return isAuthentic;
    }

    public String getSampleID() {
        return sampleID;
    }

    public String getSource() {
        return source;
    }

    public double getGlucoseLevel() {
        return glucoseLevel;
    }

    public double getFructoseLevel() {
        return fructoseLevel;
    }

    public double getSucroseLevel() {
        return sucroseLevel;
    }

    public double getMoistureContent() {
        return moistureContent;
    }

    public void displayAnalysis() {
        System.out.println("\n--- Honey Sample Report ---");
        System.out.println("Sample ID: " + sampleID);
        System.out.println("Source: " + source);
        System.out.println("Glucose Level: " + glucoseLevel + "%");
        System.out.println("Fructose Level: " + fructoseLevel + "%");
        System.out.println("Sucrose Level: " + sucroseLevel + "%");
        System.out.println("Moisture Content: " + moistureContent + "%");
        System.out.println("Purity Status: " + (isAuthentic ? "Authentic Honey ✅" : "Fake Honey ❌"));
    }
}

// Class for Blockchain-based Honey Traceability
class HoneyBlockchain {
    private List<String> chain;

    public HoneyBlockchain() {
        chain = new ArrayList<>();
        // Create the genesis block
        chain.add(generateHash("Genesis Block"));
    }

    public void addRecord(String sampleID, String source, boolean isAuthentic) {
        String record = sampleID + "|" + source + "|" + (isAuthentic ? "Authentic" : "Fake");
        String hash = generateHash(record + chain.get(chain.size() - 1)); // Include previous block hash
        chain.add(hash);
    }

    private String generateHash(String data) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] hash = md.digest(data.getBytes());
            StringBuilder hexString = new StringBuilder();
            for (byte b : hash) {
                hexString.append(String.format("%02x", b));
            }
            return hexString.toString();
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("Error generating hash");
        }
    }

    public void displayBlockchain() {
        System.out.println("\n--- Blockchain Honey Traceability ---");
        for (int i = 0; i < chain.size(); i++) {
            System.out.println("Block " + i + ": " + chain.get(i));
        }
    }
}

// AI-based Fraud Detection with Simulated Machine Learning
class HoneyMarketAnalysis {
    private List<HoneySample> samples;
    private Map<String, Double> sourceAdulterationRates;

    public HoneyMarketAnalysis() {
        samples = new ArrayList<>();
        sourceAdulterationRates = new HashMap<>();
    }

    public void addSample(HoneySample sample) {
        samples.add(sample);
        updateSourceAdulterationRates(sample);
    }

    private void updateSourceAdulterationRates(HoneySample sample) {
        String source = sample.getSource();
        double adulterationRate = sourceAdulterationRates.getOrDefault(source, 0.0);
        if (!sample.isAuthentic()) {
            adulterationRate += 1.0;
        }
        sourceAdulterationRates.put(source, adulterationRate / samples.size());
    }

    public void detectFraud() {
        int fakeCount = 0;
        int totalSamples = samples.size();
        for (HoneySample sample : samples) {
            if (!sample.isAuthentic()) {
                fakeCount++;
            }
        }
        double fraudRate = (double) fakeCount / totalSamples * 100;
        System.out.println("\n--- Market Fraud Analysis ---");
        System.out.println("Total Samples Tested: " + totalSamples);
        System.out.println("Fake Samples Detected: " + fakeCount);
        System.out.println("Fraud Rate: " + fraudRate + "%");
        if (fraudRate > 30) {
            System.out.println("⚠️ ALERT: High level of adulteration detected in the honey market! ⚠️");
        }
    }

    // Simulated Machine Learning Model for Advanced Fraud Detection
    public void advancedFraudDetection() {
        System.out.println("\n--- Advanced Fraud Detection (AI-Powered) ---");
        for (HoneySample sample : samples) {
            double anomalyScore = calculateAnomalyScore(sample);
            System.out.println("Sample ID: " + sample.getSampleID() + " | Anomaly Score: " + anomalyScore);
            if (anomalyScore > 0.7) {
                System.out.println("🚨 ALERT: Potential fraud detected in Sample ID: " + sample.getSampleID());
            }
        }
    }

    private double calculateAnomalyScore(HoneySample sample) {
        // Simulated anomaly detection based on deviations from ideal values
        double glucoseDeviation = Math.abs(sample.getGlucoseLevel() - 35) / 35;
        double fructoseDeviation = Math.abs(sample.getFructoseLevel() - 42) / 42;
        double sucroseDeviation = Math.abs(sample.getSucroseLevel() - 2.5) / 2.5;
        double moistureDeviation = Math.abs(sample.getMoistureContent() - 16) / 16;

        // Weighted average to calculate anomaly score
        return (glucoseDeviation * 0.3 + fructoseDeviation * 0.3 + sucroseDeviation * 0.2 + moistureDeviation * 0.2);
    }

    // AI-Powered Predictive Analysis
    public void predictFutureAdulteration() {
        System.out.println("\n--- AI-Powered Predictive Analysis ---");
        for (Map.Entry<String, Double> entry : sourceAdulterationRates.entrySet()) {
            String source = entry.getKey();
            double rate = entry.getValue();
            System.out.println("Source: " + source + " | Predicted Adulteration Rate: " + (rate * 100) + "%");
            if (rate > 0.5) {
                System.out.println("⚠️ WARNING: High risk of future adulteration from Source: " + source);
            }
        }
    }

    // Geographical Source Verification
    public void verifyGeographicalSource(String sampleID, String source) {
        System.out.println("\n--- Geographical Source Verification ---");
        // Simulated database of valid sources
        Map<String, String> validSources = new HashMap<>();
        validSources.put("HNY001", "Farm A");
        validSources.put("HNY002", "Farm B");
        validSources.put("HNY003", "Farm C");
        validSources.put("HNY004", "Farm D");
        validSources.put("HNY005", "Farm E");

        String validSource = validSources.get(sampleID);
        if (validSource != null && validSource.equals(source)) {
            System.out.println("Sample ID: " + sampleID + " | Source Verified: " + source);
        } else {
            System.out.println("🚨 ALERT: Source Mismatch for Sample ID: " + sampleID);
        }
    }

    // Batch Analysis
    public void analyzeBatch(List<HoneySample> batch) {
        System.out.println("\n--- Batch Analysis ---");
        int fakeCount = 0;
        for (HoneySample sample : batch) {
            if (!sample.isAuthentic()) {
                fakeCount++;
            }
        }
        double batchFraudRate = (double) fakeCount / batch.size() * 100;
        System.out.println("Batch Fraud Rate: " + batchFraudRate + "%");
        if (batchFraudRate > 30) {
            System.out.println("⚠️ ALERT: High level of adulteration detected in the batch!");
        }
    }
}

// Main class
public class SmartHoneyAuth {
    public static void main(String[] args) {
        HoneyBlockchain blockchain = new HoneyBlockchain();
        HoneyMarketAnalysis marketAnalysis = new HoneyMarketAnalysis();

        // Create honey samples
        HoneySample sample1 = new HoneySample("HNY001", "Farm A", 35.2, 40.1, 3.5, 16.5);
        HoneySample sample2 = new HoneySample("HNY002", "Farm B", 25.0, 30.5, 6.8, 20.1);
        HoneySample sample3 = new HoneySample("HNY003", "Farm C", 32.5, 39.8, 4.2, 15.3);
        HoneySample sample4 = new HoneySample("HNY004", "Farm D", 45.0, 50.5, 8.0, 21.0);
        HoneySample sample5 = new HoneySample("HNY005", "Farm E", 36.0, 42.3, 2.9, 17.0);

        // Display sample analysis
        sample1.displayAnalysis();
        sample2.displayAnalysis();
        sample3.displayAnalysis();
        sample4.displayAnalysis();
        sample5.displayAnalysis();

        // Add records to blockchain
        blockchain.addRecord(sample1.getSampleID(), sample1.getSource(), sample1.isAuthentic());
        blockchain.addRecord(sample2.getSampleID(), sample2.getSource(), sample2.isAuthentic());
        blockchain.addRecord(sample3.getSampleID(), sample3.getSource(), sample3.isAuthentic());
        blockchain.addRecord(sample4.getSampleID(), sample4.getSource(), sample4.isAuthentic());
        blockchain.addRecord(sample5.getSampleID(), sample5.getSource(), sample5.isAuthentic());

        // Add samples to market analysis
        marketAnalysis.addSample(sample1);
        marketAnalysis.addSample(sample2);
        marketAnalysis.addSample(sample3);
        marketAnalysis.addSample(sample4);
        marketAnalysis.addSample(sample5);

        // Display blockchain and fraud analysis
        blockchain.displayBlockchain();
        marketAnalysis.detectFraud();
        marketAnalysis.advancedFraudDetection();
        marketAnalysis.predictFutureAdulteration();

        // Verify geographical source
        marketAnalysis.verifyGeographicalSource("HNY001", "Farm A");
        marketAnalysis.verifyGeographicalSource("HNY002", "Farm C");

        // Batch analysis
        List<HoneySample> batch = new ArrayList<>();
        batch.add(sample1);
        batch.add(sample2);
        batch.add(sample3);
        marketAnalysis.analyzeBatch(batch);
    }
}