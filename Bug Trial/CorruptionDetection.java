import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

class Contractor {
    String name;
    double bidAmount;
    double previousContractsAvg;
    boolean isFlagged;
    double reputationScore;
    List<Double> historicalBids;

    Contractor(String name, double bidAmount, double previousContractsAvg, double reputationScore) {
        this.name = name;
        this.bidAmount = bidAmount;
        this.previousContractsAvg = previousContractsAvg;
        this.isFlagged = false;
        this.reputationScore = reputationScore;
        this.historicalBids = new ArrayList<>();
    }

    void checkFraud(double avgBid) {
        if (bidAmount > avgBid * 1.5 || bidAmount < avgBid * 0.5) {
            isFlagged = true;
        }
    }

    void updateReputation(boolean isFraud) {
        if (isFraud) {
            reputationScore -= 10; // Penalize for fraud
        } else {
            reputationScore += 5; // Reward for clean bids
        }
        reputationScore = Math.max(0, Math.min(100, reputationScore)); // Keep score between 0 and 100
    }

    void addHistoricalBid(double bid) {
        historicalBids.add(bid);
    }

    double calculateDynamicReputation() {
        double avgHistoricalBid = historicalBids.stream().mapToDouble(Double::doubleValue).average().orElse(previousContractsAvg);
        double deviation = Math.abs(bidAmount - avgHistoricalBid) / avgHistoricalBid;
        if (deviation > 0.2) {
            reputationScore -= 5; // Penalize for large deviations
        } else {
            reputationScore += 2; // Reward for consistency
        }
        return reputationScore;
    }
}

class GovernmentContract {
    String contractId;
    String department;
    double estimatedCost;
    List<Contractor> bids;

    GovernmentContract(String contractId, String department, double estimatedCost) {
        this.contractId = contractId;
        this.department = department;
        this.estimatedCost = estimatedCost;
        this.bids = new ArrayList<>();
    }

    void addBid(Contractor contractor) {
        bids.add(contractor);
    }

    void analyzeBids() {
        double total = 0;
        for (Contractor c : bids) {
            total += c.bidAmount;
        }
        double avgBid = total / bids.size();
        for (Contractor c : bids) {
            c.checkFraud(avgBid);
            c.updateReputation(c.isFlagged);
            c.calculateDynamicReputation();
        }
    }

    void displayResults() {
        System.out.println("\nContract ID: " + contractId);
        System.out.println("Department: " + department);
        System.out.println("Estimated Cost: $" + estimatedCost);
        System.out.println("Bidding Results:");
        for (Contractor c : bids) {
            System.out.printf("Contractor: %s | Bid Amount: $%.2f | Flagged: %s | Reputation Score: %.2f\n",
                    c.name, c.bidAmount, c.isFlagged ? "Yes (Potential Fraud)" : "No", c.reputationScore);
        }
    }
}

class Blockchain {
    List<String> records;

    Blockchain() {
        records = new ArrayList<>();
    }

    void addRecord(String data) {
        records.add("Block-" + records.size() + ": " + data);
    }

    void displayBlockchain() {
        System.out.println("\nBlockchain Records:");
        for (String record : records) {
            System.out.println(record);
        }
    }
}

class AnomalyDetector {
    static boolean detectAnomaly(List<Double> bidAmounts, double currentBid) {
        double mean = bidAmounts.stream().mapToDouble(Double::doubleValue).average().orElse(0);
        double stdDev = Math.sqrt(bidAmounts.stream().mapToDouble(bid -> Math.pow(bid - mean, 2)).average().orElse(0));
        double zScore = (currentBid - mean) / stdDev;
        return Math.abs(zScore) > 2; // Flag if bid is more than 2 standard deviations away
    }
}

class FraudPatternAnalyzer {
    static boolean detectPattern(List<Contractor> contractors) {
        int flaggedCount = 0;
        for (Contractor c : contractors) {
            if (c.isFlagged) {
                flaggedCount++;
            }
        }
        return flaggedCount > contractors.size() / 2; // Flag if more than half are suspicious
    }
}

class HistoricalDataAnalyzer {
    static boolean detectHistoricalAnomaly(Contractor contractor) {
        double avgHistoricalBid = contractor.historicalBids.stream().mapToDouble(Double::doubleValue).average().orElse(contractor.previousContractsAvg);
        double deviation = Math.abs(contractor.bidAmount - avgHistoricalBid) / avgHistoricalBid;
        return deviation > 0.3; // Flag if deviation is more than 30%
    }
}

class NetworkAnalyzer {
    static boolean detectCollusion(List<Contractor> contractors) {
        Map<String, Integer> bidFrequency = new HashMap<>();
        for (Contractor c : contractors) {
            bidFrequency.put(c.name, bidFrequency.getOrDefault(c.name, 0) + 1);
        }
        return bidFrequency.values().stream().anyMatch(count -> count > 1); // Flag if a contractor bids more than once
    }
}

public class CorruptionDetection {
    public static void main(String[] args) {
        Blockchain blockchain = new Blockchain();
        List<GovernmentContract> contracts = new ArrayList<>();

        GovernmentContract contract1 = new GovernmentContract("C-101", "Infrastructure", 500000);
        contract1.addBid(new Contractor("ABC Corp", 600000, 550000, 85));
        contract1.addBid(new Contractor("XYZ Ltd", 480000, 470000, 90));
        contract1.addBid(new Contractor("LMN Group", 750000, 500000, 70));
        contract1.analyzeBids();
        contracts.add(contract1);

        GovernmentContract contract2 = new GovernmentContract("C-102", "Health", 200000);
        contract2.addBid(new Contractor("MediCare", 220000, 215000, 80));
        contract2.addBid(new Contractor("HealthFirst", 190000, 180000, 95));
        contract2.addBid(new Contractor("WellLife", 300000, 210000, 60));
        contract2.analyzeBids();
        contracts.add(contract2);

        GovernmentContract contract3 = new GovernmentContract("C-103", "Defense", 800000);
        contract3.addBid(new Contractor("DefSecure", 900000, 850000, 75));
        contract3.addBid(new Contractor("ShieldTech", 780000, 770000, 85));
        contract3.addBid(new Contractor("Armor Inc", 1300000, 810000, 50));
        contract3.analyzeBids();
        contracts.add(contract3);

        // Anomaly Detection
        List<Double> allBids = new ArrayList<>();
        for (GovernmentContract contract : contracts) {
            for (Contractor c : contract.bids) {
                allBids.add(c.bidAmount);
            }
        }
        for (GovernmentContract contract : contracts) {
            for (Contractor c : contract.bids) {
                if (AnomalyDetector.detectAnomaly(allBids, c.bidAmount)) {
                    System.out.printf("\nAnomaly Detected: Contractor %s's bid of $%.2f is suspicious.\n",
                            c.name, c.bidAmount);
                }
            }
        }

        // Fraud Pattern Analysis
        for (GovernmentContract contract : contracts) {
            if (FraudPatternAnalyzer.detectPattern(contract.bids)) {
                System.out.printf("\nFraud Pattern Detected in Contract %s: More than half of the bids are flagged.\n",
                        contract.contractId);
            }
        }

        // Historical Data Analysis
        for (GovernmentContract contract : contracts) {
            for (Contractor c : contract.bids) {
                if (HistoricalDataAnalyzer.detectHistoricalAnomaly(c)) {
                    System.out.printf("\nHistorical Anomaly Detected: Contractor %s's bid of $%.2f deviates significantly from historical data.\n",
                            c.name, c.bidAmount);
                }
            }
        }

        // Network Analysis
        for (GovernmentContract contract : contracts) {
            if (NetworkAnalyzer.detectCollusion(contract.bids)) {
                System.out.printf("\nCollusion Detected in Contract %s: Possible collusion among contractors.\n",
                        contract.contractId);
            }
        }

        // Display Results
        for (GovernmentContract contract : contracts) {
            contract.displayResults();
            blockchain.addRecord("Contract: " + contract.contractId + " analyzed and stored.");
        }

        blockchain.displayBlockchain();
    }
}