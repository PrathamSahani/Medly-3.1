// Blockchain-Based Global Supply Chain Anti-Theft & Tracking for High-Value Goods
import java.security.*;
import java.util.*;

class Block {
    String previousHash;
    String data;
    long timestamp;
    String hash;
    int nonce;
    static final int DIFFICULTY = 4;  // Proof of work difficulty

    public Block(String data, String previousHash) {
        this.previousHash = previousHash;
        this.data = data;
        this.timestamp = System.nanoTime(); // More precise timestamp
        this.nonce = 0;
        this.hash = mineBlock();
    }

    public String calculateHash() {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            String input = previousHash + timestamp + nonce + data;
            byte[] hashBytes = digest.digest(input.getBytes());
            StringBuilder hexString = new StringBuilder();
            for (byte b : hashBytes) {
                hexString.append(String.format("%02x", b));
            }
            return hexString.toString();
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    public String mineBlock() {
        String target = "0".repeat(DIFFICULTY);
        while (!calculateHash().substring(0, DIFFICULTY).equals(target)) {
            nonce++;
        }
        return calculateHash();
    }
}

class Blockchain {
    private List<Block> chain;
    private Set<String> transactions;  // To prevent duplicate transactions

    public Blockchain() {
        chain = new ArrayList<>();
        transactions = new HashSet<>();
        chain.add(new Block("Genesis Block", "0"));
    }

    public boolean addBlock(String data) {
        if (transactions.contains(data)) {
            System.out.println("Transaction rejected: Duplicate detected!");
            return false;
        }
        Block newBlock = new Block(data, chain.get(chain.size() - 1).hash);
        chain.add(newBlock);
        transactions.add(data);
        return true;
    }

    public boolean isChainValid() {
        for (int i = 1; i < chain.size(); i++) {
            if (!chain.get(i).previousHash.equals(chain.get(i - 1).hash)) {
                return false;
            }
        }
        return true;
    }

    public void displayChain() {
        for (Block block : chain) {
            System.out.println("Data: " + block.data);
            System.out.println("Hash: " + block.hash);
            System.out.println("Previous Hash: " + block.previousHash);
            System.out.println("Nonce: " + block.nonce);
            System.out.println("Timestamp: " + block.timestamp);
            System.out.println("---------------------------");
        }
    }
}

// Multi-Level Biometric Lock
class BiometricLock {
    private Map<String, Integer> authorizedFingerprints;

    public BiometricLock(Map<String, Integer> fingerprints) {
        this.authorizedFingerprints = fingerprints;
    }

    public boolean authenticate(String fingerprint, int securityLevel) {
        return authorizedFingerprints.getOrDefault(fingerprint, -1) >= securityLevel;
    }

    public void addAuthorizedFingerprint(String fingerprint, int level) {
        authorizedFingerprints.put(fingerprint, level);
    }
}

// Dynamic Geofencing with Zone Prioritization
class Geofencing {
    private List<double[]> allowedZones;

    public Geofencing() {
        this.allowedZones = new ArrayList<>();
    }

    public void addZone(double lat, double lon, double radius) {
        allowedZones.add(new double[]{lat, lon, radius});
    }

    public boolean isInsideZone(double lat, double lon) {
        for (double[] zone : allowedZones) {
            double distance = Math.sqrt(Math.pow(lat - zone[0], 2) + Math.pow(lon - zone[1], 2));
            if (distance <= zone[2]) {
                return true;
            }
        }
        return false;
    }

    public String closestZone(double lat, double lon) {
        double minDistance = Double.MAX_VALUE;
        double[] closestZone = null;
        for (double[] zone : allowedZones) {
            double distance = Math.sqrt(Math.pow(lat - zone[0], 2) + Math.pow(lon - zone[1], 2));
            if (distance < minDistance) {
                minDistance = distance;
                closestZone = zone;
            }
        }
        return closestZone != null ? "Closest to (" + closestZone[0] + ", " + closestZone[1] + ")" : "No zones available";
    }
}

// Supply Chain Node with Auto-Recovery
class SupplyChainNode {
    private boolean isCompromised;
    private String data;

    public SupplyChainNode(String data) {
        this.data = data;
        this.isCompromised = false;
    }

    public void attemptUnauthorizedAccess() {
        System.out.println("Unauthorized access detected! Data locked...");
        this.data = "DATA WIPED";
        this.isCompromised = true;
    }

    public boolean recoverData(String adminPassword) {
        if (adminPassword.equals("Secure123")) {
            this.data = "Recovered Sensitive Cargo Data";
            this.isCompromised = false;
            return true;
        }
        return false;
    }

    public String getData() {
        return isCompromised ? "NO DATA AVAILABLE" : data;
    }
}

// Ownership Transfer with Expiry
class OwnershipTransfer {
    private List<PublicKey> requiredSigners;
    private long expiryTime; // Transaction expiry time

    public OwnershipTransfer(List<PublicKey> requiredSigners, long expiryTime) {
        this.requiredSigners = requiredSigners;
        this.expiryTime = expiryTime + System.nanoTime(); // Expiry in nanoseconds
    }

    public boolean authorizeTransfer(List<byte[]> signatures, String transactionData, List<PublicKey> providedKeys) throws Exception {
        if (System.nanoTime() > expiryTime) {
            System.out.println("Transaction Expired!");
            return false;
        }

        if (signatures.size() < requiredSigners.size()) return false;

        for (int i = 0; i < requiredSigners.size(); i++) {
            Signature sig = Signature.getInstance("SHA256withRSA");
            sig.initVerify(requiredSigners.get(i));
            sig.update(transactionData.getBytes());
            if (!sig.verify(signatures.get(i))) {
                return false;
            }
        }
        return true;
    }
}

public class BlockchainSupplyChain {
    public static void main(String[] args) throws Exception {
        Blockchain blockchain = new Blockchain();
        blockchain.addBlock("Shipment A -> Warehouse B");
        blockchain.addBlock("Shipment A -> Warehouse B"); // Duplicate check
        blockchain.addBlock("Warehouse B -> Customer C");
        blockchain.displayChain();

        Map<String, Integer> fingerprints = new HashMap<>();
        fingerprints.put("12345ABC", 2);
        fingerprints.put("67890XYZ", 3);
        BiometricLock lock = new BiometricLock(fingerprints);
        System.out.println("Biometric Authentication Level 2: " + lock.authenticate("67890XYZ", 2));

        Geofencing geofence = new Geofencing();
        geofence.addZone(37.7749, -122.4194, 0.5);
        System.out.println("Closest zone: " + geofence.closestZone(40.7128, -74.0061));

        SupplyChainNode node = new SupplyChainNode("Sensitive Cargo Data");
        node.attemptUnauthorizedAccess();
        System.out.println("Data Recovery: " + (node.recoverData("Secure123") ? "Success" : "Failed"));

        KeyPairGenerator keyGen = KeyPairGenerator.getInstance("RSA");
        keyGen.initialize(2048);
        KeyPair owner1 = keyGen.generateKeyPair();
        KeyPair owner2 = keyGen.generateKeyPair();

        OwnershipTransfer ownership = new OwnershipTransfer(Arrays.asList(owner1.getPublic(), owner2.getPublic()), 5000000000L);
        System.out.println("Transaction Authorization: " + ownership.authorizeTransfer(new ArrayList<>(), "Transfer Shipment X", Arrays.asList(owner1.getPublic())));
    }
}
