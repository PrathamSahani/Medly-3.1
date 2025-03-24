import java.util.ArrayList;
import java.util.List;

class MilkSample {
    private String sampleId;
    private double fatContent;
    private double proteinContent;
    private double lactoseContent;
    private double waterContent;
    private double impurityLevel;
    private double pHLevel;
    private double temperature;
    private double density;
    private boolean isPure;

    public MilkSample(String sampleId, double fatContent, double proteinContent, double lactoseContent, double waterContent, double impurityLevel, double pHLevel, double temperature, double density) {
        this.sampleId = sampleId;
        this.fatContent = fatContent;
        this.proteinContent = proteinContent;
        this.lactoseContent = lactoseContent;
        this.waterContent = waterContent;
        this.impurityLevel = impurityLevel;
        this.pHLevel = pHLevel;
        this.temperature = temperature;
        this.density = density;
        this.isPure = detectPurity();
    }

    public boolean detectPurity() {
        return fatContent >= 3.5 && proteinContent >= 3.0 && lactoseContent >= 4.5 && waterContent <= 87.0 && impurityLevel <= 0.5 && pHLevel >= 6.5 && pHLevel <= 7.0 && temperature >= 4.0 && temperature <= 6.0 && density >= 1.02 && density <= 1.04;
    }

    public void displayResults() {
        System.out.println("Sample ID: " + sampleId);
        System.out.println("Fat Content: " + fatContent + "%");
        System.out.println("Protein Content: " + proteinContent + "%");
        System.out.println("Lactose Content: " + lactoseContent + "%");
        System.out.println("Water Content: " + waterContent + "%");
        System.out.println("Impurity Level: " + impurityLevel + "%");
        System.out.println("pH Level: " + pHLevel);
        System.out.println("Temperature: " + temperature + "°C");
        System.out.println("Density: " + density + " g/cm³");
        System.out.println("Milk Purity Status: " + (isPure ? "Pure" : "Adulterated"));
    }

    public String getSampleId() {
        return sampleId;
    }

    public double getFatContent() {
        return fatContent;
    }

    public double getProteinContent() {
        return proteinContent;
    }

    public double getLactoseContent() {
        return lactoseContent;
    }

    public double getWaterContent() {
        return waterContent;
    }

    public double getImpurityLevel() {
        return impurityLevel;
    }

    public double getpHLevel() {
        return pHLevel;
    }

    public double getTemperature() {
        return temperature;
    }

    public double getDensity() {
        return density;
    }

    public boolean isPure() {
        return isPure;
    }
}

class BlockchainRecord {
    private String recordId;
    private String sampleId;
    private String timestamp;
    private boolean isPure;
    private String details;

    public BlockchainRecord(String recordId, String sampleId, String timestamp, boolean isPure, String details) {
        this.recordId = recordId;
        this.sampleId = sampleId;
        this.timestamp = timestamp;
        this.isPure = isPure;
        this.details = details;
    }

    public void displayRecord() {
        System.out.println("Blockchain Record ID: " + recordId);
        System.out.println("Sample ID: " + sampleId);
        System.out.println("Timestamp: " + timestamp);
        System.out.println("Milk Status: " + (isPure ? "Pure" : "Adulterated"));
        System.out.println("Details: " + details);
    }
}

class ComplianceCheck {
    public static boolean verifyCompliance(MilkSample sample) {
        return sample != null && sample.detectPurity();
    }

    public static boolean advancedComplianceCheck(MilkSample sample) {
        return sample != null && sample.detectPurity() && sample.getpHLevel() >= 6.5 && sample.getpHLevel() <= 7.0 && sample.getTemperature() >= 4.0 && sample.getTemperature() <= 6.0 && sample.getDensity() >= 1.02 && sample.getDensity() <= 1.04;
    }
}

class MachineLearningModel {
    public static boolean predictPurity(MilkSample sample) {
        // Simulate a machine learning model prediction
        double score = (sample.getFatContent() * 0.2) + (sample.getProteinContent() * 0.2) + (sample.getLactoseContent() * 0.2) + (sample.getWaterContent() * 0.1) + (sample.getImpurityLevel() * 0.1) + (sample.getpHLevel() * 0.1) + (sample.getTemperature() * 0.05) + (sample.getDensity() * 0.05);
        return score >= 0.8;
    }
}

class DataNormalization {
    public static MilkSample normalize(MilkSample sample) {
        double fatContent = (sample.getFatContent() - 3.0) / 2.0;
        double proteinContent = (sample.getProteinContent() - 2.5) / 1.5;
        double lactoseContent = (sample.getLactoseContent() - 4.0) / 1.0;
        double waterContent = (sample.getWaterContent() - 85.0) / 5.0;
        double impurityLevel = sample.getImpurityLevel() / 2.0;
        double pHLevel = (sample.getpHLevel() - 6.0) / 1.0;
        double temperature = (sample.getTemperature() - 4.0) / 2.0;
        double density = (sample.getDensity() - 1.0) / 0.1;

        return new MilkSample(sample.getSampleId(), fatContent, proteinContent, lactoseContent, waterContent, impurityLevel, pHLevel, temperature, density);
    }
}

class Logger {
    private List<String> logs;

    public Logger() {
        this.logs = new ArrayList<>();
    }

    public void log(String message) {
        logs.add(message);
    }

    public void displayLogs() {
        System.out.println("System Logs:");
        for (String log : logs) {
            System.out.println(log);
        }
    }
}

public class MilkAdulterationDetection {
    public static void main(String[] args) {
        Logger logger = new Logger();
        logger.log("AI-Driven Milk Adulteration Detection System Started");

        MilkSample sample1 = new MilkSample("SMP001", 3.8, 3.2, 4.7, 86.5, 0.3, 6.8, 5.0, 1.03);
        MilkSample sample2 = new MilkSample("SMP002", 2.9, 2.5, 3.8, 89.0, 1.2, 6.2, 7.0, 1.01);

        logger.log("Sample 1 Created: " + sample1.getSampleId());
        logger.log("Sample 2 Created: " + sample2.getSampleId());

        sample1.displayResults();
        System.out.println("-------------------------------");
        sample2.displayResults();

        BlockchainRecord record1 = new BlockchainRecord("REC001", "SMP001", "2025-03-15 10:00:00", sample1.detectPurity(), "Sample 1 Details");
        BlockchainRecord record2 = new BlockchainRecord("REC002", "SMP002", "2025-03-15 10:30:00", sample2.detectPurity(), "Sample 2 Details");

        logger.log("Blockchain Record 1 Created: " + record1);
        logger.log("Blockchain Record 2 Created: " + record2);

        System.out.println("\nBlockchain Tracking:");
        record1.displayRecord();
        System.out.println("-------------------------------");
        record2.displayRecord();

        System.out.println("\nGovernment Compliance Verification:");
        System.out.println("Sample 1 Compliance: " + (ComplianceCheck.verifyCompliance(sample1) ? "Passed" : "Failed"));
        System.out.println("Sample 2 Compliance: " + (ComplianceCheck.verifyCompliance(sample2) ? "Passed" : "Failed"));

        System.out.println("\nAdvanced Compliance Verification:");
        System.out.println("Sample 1 Advanced Compliance: " + (ComplianceCheck.advancedComplianceCheck(sample1) ? "Passed" : "Failed"));
        System.out.println("Sample 2 Advanced Compliance: " + (ComplianceCheck.advancedComplianceCheck(sample2) ? "Passed" : "Failed"));

        System.out.println("\nMachine Learning Model Prediction:");
        System.out.println("Sample 1 Purity Prediction: " + (MachineLearningModel.predictPurity(sample1) ? "Pure" : "Adulterated"));
        System.out.println("Sample 2 Purity Prediction: " + (MachineLearningModel.predictPurity(sample2) ? "Pure" : "Adulterated"));

        MilkSample normalizedSample1 = DataNormalization.normalize(sample1);
        MilkSample normalizedSample2 = DataNormalization.normalize(sample2);

        logger.log("Sample 1 Normalized: " + normalizedSample1.getSampleId());
        logger.log("Sample 2 Normalized: " + normalizedSample2.getSampleId());

        System.out.println("\nNormalized Sample 1 Results:");
        normalizedSample1.displayResults();
        System.out.println("-------------------------------");
        System.out.println("Normalized Sample 2 Results:");
        normalizedSample2.displayResults();

        logger.log("AI-Driven Milk Adulteration Detection System Ended");
        logger.displayLogs();
    }
}