import java.util.*;
import java.io.*;

// Class representing an Intellectual Property Record
class IPRecord {
    private String title;
    private String owner;
    private String content;
    private String hash; // Simulating blockchain storage

    public IPRecord(String title, String owner, String content) {
        this.title = title;
        this.owner = owner;
        this.content = content;
        this.hash = generateHash(content);
    }

    private String generateHash(String content) {
        int hashVal = 0;
        for (char c : content.toCharArray()) {
            hashVal += c * 31; // Simple hash simulation
        }
        return "HASH-" + hashVal;
    }

    public String getTitle() {
        return title;
    }

    public String getOwner() {
        return owner;
    }

    public String getContent() {
        return content;
    }

    public String getHash() {
        return hash;
    }

    public void displayRecord() {
        System.out.println("Title: " + title);
        System.out.println("Owner: " + owner);
        System.out.println("Content: " + content);
        System.out.println("Blockchain Hash: " + hash);
        System.out.println("----------------------------------");
    }
}

// Simulated Web Crawler for detecting IP Violations
class WebCrawler {
    private List<String> crawledData = new ArrayList<>();

    public WebCrawler() {
        crawlWeb();
    }

    private void crawlWeb() {
        // Simulated web data
        crawledData.add("New AI patent by ABC Corp on machine learning models.");
        crawledData.add("Unauthorized copy of 'AI-driven fraud detection' found.");
        crawledData.add("XYZ Inc has published a paper on intellectual property security.");
        crawledData.add("Plagiarized content from 'AI in finance' detected.");
        crawledData.add("Legal disputes in blockchain-based IP protection are rising.");
        crawledData.add("Fraud detection AI model is being used without permission.");
        crawledData.add("AI for financial predictions is being replicated illegally.");
    }

    public List<String> getCrawledData() {
        return crawledData;
    }
}

// Advanced Text Similarity Detection using Levenshtein Distance
class TextSimilarityDetector {
    public static int calculateLevenshteinDistance(String str1, String str2) {
        int[][] dp = new int[str1.length() + 1][str2.length() + 1];

        for (int i = 0; i <= str1.length(); i++) {
            for (int j = 0; j <= str2.length(); j++) {
                if (i == 0) {
                    dp[i][j] = j;
                } else if (j == 0) {
                    dp[i][j] = i;
                } else {
                    dp[i][j] = Math.min(
                        Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1),
                        dp[i - 1][j - 1] + (str1.charAt(i - 1) == str2.charAt(j - 1) ? 0 : 1)
                    );
                }
            }
        }
        return dp[str1.length()][str2.length()];
    }

    public static double calculateSimilarityPercentage(String str1, String str2) {
        int maxLen = Math.max(str1.length(), str2.length());
        if (maxLen == 0) return 100.0; // Both strings are empty
        int distance = calculateLevenshteinDistance(str1, str2);
        return (1.0 - (double) distance / maxLen) * 100;
    }
}

// Simulated NLP Library for Semantic Analysis
class NLPAnalyzer {
    public static boolean isSemanticallySimilar(String text1, String text2) {
        // Simulated semantic analysis
        return TextSimilarityDetector.calculateSimilarityPercentage(text1, text2) > 70.0;
    }
}

// AI Plagiarism Detector with Advanced Features
class AIDetector {
    private List<IPRecord> registeredIPs;

    public AIDetector(List<IPRecord> registeredIPs) {
        this.registeredIPs = registeredIPs;
    }

    public List<String> detectViolations(List<String> webData) {
        List<String> violations = new ArrayList<>();
        for (String data : webData) {
            for (IPRecord ip : registeredIPs) {
                if (NLPAnalyzer.isSemanticallySimilar(data, ip.getContent())) {
                    double similarity = TextSimilarityDetector.calculateSimilarityPercentage(data, ip.getContent());
                    violations.add("Violation Detected: '" + data + "' matches '" + ip.getTitle() + "' with " + String.format("%.2f", similarity) + "% similarity");
                }
            }
        }
        return violations;
    }
}

// Priority-Based Violation Ranking System
class ViolationRanker {
    public static List<String> rankViolations(List<String> violations) {
        violations.sort((v1, v2) -> {
            double sim1 = Double.parseDouble(v1.split("with ")[1].replace("% similarity", ""));
            double sim2 = Double.parseDouble(v2.split("with ")[1].replace("% similarity", ""));
            return Double.compare(sim2, sim1); // Sort in descending order
        });
        return violations;
    }
}

// Class for generating automated legal reports
class LegalReportGenerator {
    private static int reportCount = 0;

    public static void generateReport(String violation) {
        String fileName = "Legal_Report_" + (++reportCount) + ".txt";
        try (BufferedWriter writer = new BufferedWriter(new FileWriter(fileName))) {
            writer.write("=== Legal Infringement Report ===\n");
            writer.write("Violation Details:\n");
            writer.write(violation + "\n");
            writer.write("Action: Initiating legal proceedings...\n");
            System.out.println("Report Generated: " + fileName);
        } catch (IOException e) {
            System.out.println("Error writing report file.");
        }
    }
}

// Blockchain IP Protection Simulation
class Blockchain {
    private List<String> chain = new ArrayList<>();

    public void registerIP(IPRecord record) {
        chain.add(record.getHash());
        System.out.println("IP Registered on Blockchain: " + record.getTitle() + " | Hash: " + record.getHash());
    }

    public boolean verifyIntegrity(IPRecord record) {
        return chain.contains(record.getHash());
    }
}

// Main System
public class IPViolationDetectionSystem {
    private static List<IPRecord> registeredIPs = new ArrayList<>();
    private static WebCrawler webCrawler;
    private static AIDetector aiDetector;
    private static Blockchain blockchain;

    static {
        initializeSystem();
    }

    private static void initializeSystem() {
        System.out.println("Initializing AI-Driven IP Violation Detection System...");
        
        // Registering some IPs in the system
        registeredIPs.add(new IPRecord("AI-Driven Fraud Detection", "Tech Corp", "fraud detection AI model"));
        registeredIPs.add(new IPRecord("Blockchain Security Patent", "SecureTech", "blockchain-based security model"));
        registeredIPs.add(new IPRecord("AI in Finance", "FinTech AI", "AI for financial predictions"));
        
        blockchain = new Blockchain();
        for (IPRecord record : registeredIPs) {
            blockchain.registerIP(record);
        }
        
        webCrawler = new WebCrawler();
        aiDetector = new AIDetector(registeredIPs);
    }

    private static void detectAndReportViolations() {
        System.out.println("\nScanning Web for IP Violations...");
        List<String> crawledData = webCrawler.getCrawledData();
        List<String> violations = aiDetector.detectViolations(crawledData);

        if (violations.isEmpty()) {
            System.out.println("No violations detected.");
        } else {
            System.out.println("Violations Detected:");
            violations = ViolationRanker.rankViolations(violations);
            for (String violation : violations) {
                System.out.println(violation);
                LegalReportGenerator.generateReport(violation);
            }
        }
    }

    private static void verifyBlockchainIntegrity() {
        System.out.println("\nVerifying IP Integrity on Blockchain...");
        for (IPRecord record : registeredIPs) {
            if (blockchain.verifyIntegrity(record)) {
                System.out.println("Integrity Verified for: " + record.getTitle());
            } else {
                System.out.println("Warning: Integrity Issue Detected for " + record.getTitle());
            }
        }
    }

    public static void main(String[] args) {
        System.out.println("\n--- AI-Driven IP Violation Detection System ---\n");

        // Display registered IP records
        System.out.println("Registered Intellectual Properties:");
        for (IPRecord record : registeredIPs) {
            record.displayRecord();
        }

        // Detect and report violations
        detectAndReportViolations();

        // Verify blockchain integrity
        verifyBlockchainIntegrity();

        System.out.println("\nSystem Execution Completed.");
    }
}