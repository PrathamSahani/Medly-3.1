// Blockchain-Based Water Quality Monitoring and Compliance System

import java.security.MessageDigest;
import java.util.*;

class Block {
    private String previousHash;
    private String dataHash;
    private long timestamp;
    private String hash;
    private int nonce;
    private int difficulty;
    private List<String> transactions; // Store multiple sensor transactions

    public Block(String previousHash, List<String> transactions, int difficulty) {
        this.previousHash = previousHash;
        this.timestamp = System.currentTimeMillis();
        this.transactions = transactions;
        this.dataHash = hash(String.join("|", transactions));
        this.difficulty = difficulty;
        this.hash = mineBlock(previousHash + dataHash + timestamp);
    }

    private String mineBlock(String input) {
        String prefix = "0".repeat(difficulty);
        while (true) {
            String attempt = input + nonce;
            String newHash = hash(attempt);
            if (newHash.startsWith(prefix)) {
                return newHash;
            }
            nonce++;
        }
    }

    private String hash(String input) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(input.getBytes("UTF-8"));
            StringBuilder hexString = new StringBuilder();
            for (byte b : hash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) hexString.append('0');
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    public String getHash() {
        return hash;
    }

    public String getPreviousHash() {
        return previousHash;
    }

    public int getNonce() {
        return nonce;
    }

    public int getDifficulty() {
        return difficulty;
    }

    public long getTimestamp() {
        return timestamp;
    }

    public boolean verifyProofOfWork() {
        return hash.startsWith("0".repeat(difficulty));
    }

    public List<String> getTransactions() {
        return transactions;
    }
}

class Blockchain {
    private List<Block> chain;
    private int difficulty;
    private List<String> pendingTransactions;

    public Blockchain(int initialDifficulty) {
        chain = new ArrayList<>();
        this.difficulty = initialDifficulty;
        pendingTransactions = new ArrayList<>();
        chain.add(new Block("0", List.of("Genesis Block"), difficulty));
    }

    public void addTransaction(String transaction) {
        pendingTransactions.add(transaction);
    }

    public void minePendingTransactions() {
        if (pendingTransactions.isEmpty()) return;
        Block previousBlock = chain.get(chain.size() - 1);
        Block newBlock = new Block(previousBlock.getHash(), new ArrayList<>(pendingTransactions), difficulty);
        chain.add(newBlock);
        pendingTransactions.clear();
        adjustDifficulty();
    }

    private void adjustDifficulty() {
        if (chain.size() % 5 == 0) {
            long avgTime = (chain.get(chain.size() - 1).getTimestamp() - chain.get(chain.size() - 5).getTimestamp()) / 5;
            if (avgTime < 2000) difficulty++;
            else if (avgTime > 5000 && difficulty > 1) difficulty--;
        }
    }

    public boolean verifyIntegrity() {
        for (int i = 1; i < chain.size(); i++) {
            Block current = chain.get(i);
            Block previous = chain.get(i - 1);
            if (!current.getPreviousHash().equals(previous.getHash()) || !current.verifyProofOfWork()) {
                return false;
            }
        }
        return true;
    }

    public Block getBlock(int index) {
        return (index >= 0 && index < chain.size()) ? chain.get(index) : null;
    }

    public int getChainSize() {
        return chain.size();
    }

    public List<Block> getAllBlocks() {
        return chain;
    }
}

class PeerNode {
    private Blockchain blockchain;

    public PeerNode(int difficulty) {
        blockchain = new Blockchain(difficulty);
    }

    public void receiveTransaction(String transaction) {
        blockchain.addTransaction(transaction);
    }

    public void mineTransactions() {
        blockchain.minePendingTransactions();
    }

    public boolean verifyBlockchain() {
        return blockchain.verifyIntegrity();
    }

    public void printBlockchain() {
        for (Block block : blockchain.getAllBlocks()) {
            System.out.println("Block: " + block.getHash() + " | Prev: " + block.getPreviousHash());
        }
    }
}

class WaterQualitySystem {
    private List<PeerNode> nodes;

    public WaterQualitySystem(int difficulty, int numNodes) {
        nodes = new ArrayList<>();
        for (int i = 0; i < numNodes; i++) {
            nodes.add(new PeerNode(difficulty));
        }
    }

    public String processSensorData(List<Map<String, Object>> sensorReadings) {
        StringBuilder data = new StringBuilder();
        boolean allSafe = true;

        for (Map<String, Object> reading : sensorReadings) {
            String sensorId = (String) reading.get("sensorId");
            String location = (String) reading.get("location");
            double pH = (double) reading.get("pH");
            double turbidity = (double) reading.get("turbidity");
            double lead = (double) reading.get("lead");
            double arsenic = (double) reading.get("arsenic");

            String transaction = String.format("Sensor: %s, Location: %s, pH: %.2f, Turbidity: %.2f, Lead: %.3f, Arsenic: %.3f",
                    sensorId, location, pH, turbidity, lead, arsenic);
            data.append(transaction).append("\n");

            boolean safe = pH >= 6.5 && pH <= 8.5 && turbidity <= 15 && lead <= 0.015 && arsenic <= 0.01;
            if (!safe) {
                allSafe = false;
            }

            nodes.get(new Random().nextInt(nodes.size())).receiveTransaction(transaction);
        }

        for (PeerNode node : nodes) {
            node.mineTransactions();
        }

        return String.format("{\"compliance_status\": \"%s\", \"historical_data_verified\": %b}",
                allSafe ? "safe" : "unsafe", verifyNetworkIntegrity());
    }

    private boolean verifyNetworkIntegrity() {
        for (PeerNode node : nodes) {
            if (!node.verifyBlockchain()) {
                return false;
            }
        }
        return true;
    }

    public void printNetwork() {
        for (int i = 0; i < nodes.size(); i++) {
            System.out.println("=== Node " + (i + 1) + " Blockchain ===");
            nodes.get(i).printBlockchain();
        }
    }
}

public class main {
    public static void main(String[] args) {
        WaterQualitySystem system = new WaterQualitySystem(3, 3);

        List<Map<String, Object>> sensorReadings = new ArrayList<>();
        
        Map<String, Object> reading1 = new HashMap<>();
        reading1.put("sensorId", "WQ_001");
        reading1.put("location", "River A");
        reading1.put("pH", 7.2);
        reading1.put("turbidity", 10.0);
        reading1.put("lead", 0.005);
        reading1.put("arsenic", 0.002);
        sensorReadings.add(reading1);

        Map<String, Object> reading2 = new HashMap<>();
        reading2.put("sensorId", "WQ_002");
        reading2.put("location", "Lake B");
        reading2.put("pH", 6.8);
        reading2.put("turbidity", 20.0);
        reading2.put("lead", 0.012);
        reading2.put("arsenic", 0.009);
        sensorReadings.add(reading2);

        String output = system.processSensorData(sensorReadings);
        System.out.println(output);

        system.printNetwork();
    }
}
