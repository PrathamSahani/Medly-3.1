// Decentralized Fundraising for Animal Rescue & Shelters
import java.util.*;
import java.security.*;

class Blockchain {
    private static final List<Block> chain = new ArrayList<>();
    
    static {
        chain.add(new Block(0, "Genesis Block", "0"));
    }

    public static String addTransaction(String campaignId, String donorId, String donationAmount) {
        try {
            String data = campaignId + donorId + donationAmount + System.currentTimeMillis();
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(data.getBytes());
            String transactionProof = bytesToHex(hash);

            Block previousBlock = chain.get(chain.size() - 1);
            Block newBlock = new Block(previousBlock.getIndex() + 1, transactionProof, previousBlock.getHash());
            newBlock.mineBlock(4); // Increased Proof-of-Work difficulty
            chain.add(newBlock);
            return newBlock.getHash();
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("Error generating transaction proof", e);
        }
    }

    public static void printBlockchain() {
        for (Block block : chain) {
            System.out.println(block);
        }
    }

    public static String bytesToHex(byte[] bytes) {
        StringBuilder hexString = new StringBuilder();
        for (byte b : bytes) {
            String hex = Integer.toHexString(0xff & b);
            if (hex.length() == 1) {
                hexString.append('0');
            }
            hexString.append(hex);
        }
        return hexString.toString();
    }
}

class Block {
    private final int index;
    private final String previousHash;
    private final String data;
    private String hash;
    private int nonce;

    public Block(int index, String data, String previousHash) {
        this.index = index;
        this.data = data;
        this.previousHash = previousHash;
        this.hash = calculateHash();
    }

    public String calculateHash() {
        try {
            String input = index + previousHash + data + nonce;
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hashBytes = digest.digest(input.getBytes());
            return Blockchain.bytesToHex(hashBytes);
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException(e);
        }
    }

    public void mineBlock(int difficulty) {
        String target = "0".repeat(difficulty);
        while (!calculateHash().substring(0, difficulty).equals(target)) {
            nonce++;
            hash = calculateHash();
        }
    }

    public int getIndex() {
        return index;
    }

    public String getHash() {
        return hash;
    }

    @Override
    public String toString() {
        return "Block #" + index + " [Hash: " + hash + ", Previous: " + previousHash + ", Data: " + data + "]";
    }
}

class Campaign {
    private static final Map<String, Campaign> campaigns = new HashMap<>();
    private final String id;
    private final String name;
    private final String cause;
    private final String ownerId;
    private double fundsRaised;
    private final double goal;
    private boolean completed;
    private double withdrawalRequest;
    private int approvals;

    public Campaign(String id, String name, String cause, double goal, String ownerId) {
        this.id = id;
        this.name = name;
        this.cause = cause;
        this.goal = goal;
        this.fundsRaised = 0;
        this.completed = false;
        this.ownerId = ownerId;
        this.withdrawalRequest = 0;
        this.approvals = 0;
        campaigns.put(id, this);
    }

    public void receiveDonation(double amount) {
        if (completed) {
            System.out.println("Campaign already completed!");
            return;
        }
        fundsRaised += amount;
        if (fundsRaised >= goal) {
            completed = true;
            System.out.println("Campaign '" + name + "' has reached its goal and is now completed!");
        }
    }

    public void requestWithdrawal(double amount) {
        if (amount > fundsRaised) {
            System.out.println("Insufficient funds for withdrawal.");
            return;
        }
        withdrawalRequest = amount;
        approvals = 0;
        System.out.println("Withdrawal of " + amount + " ETH requested for campaign: " + name);
    }

    public void approveWithdrawal() {
        approvals++;
        if (approvals >= 2) {  // Minimum 2 approvals required
            fundsRaised -= withdrawalRequest;
            withdrawalRequest = 0;
            approvals = 0;
            System.out.println("Withdrawal approved and executed for campaign: " + name);
        } else {
            System.out.println("Approval count: " + approvals + "/2");
        }
    }

    public static void createCampaign(String id, String name, String cause, double goal, String ownerId) {
        new Campaign(id, name, cause, goal, ownerId);
    }

    public static Campaign getCampaign(String id) {
        return campaigns.get(id);
    }

    public static void listCampaigns() {
        for (Campaign c : campaigns.values()) {
            System.out.println("ID: " + c.id + ", Name: " + c.name + ", Cause: " + c.cause + 
                ", Funds Raised: " + c.fundsRaised + "/" + c.goal + " ETH, Completed: " + c.completed);
        }
    }
}

class Donor {
    public static final Map<String, Donor> donors = new HashMap<>();
    private final String id;
    private final String name;
    private double totalDonations;
    private int trustScore;

    public Donor(String id, String name) {
        this.id = id;
        this.name = name;
        this.totalDonations = 0;
        this.trustScore = 50; // Default trust score
        donors.put(id, this);
    }

    public void donate(String campaignId, double amount) {
        Campaign campaign = Campaign.getCampaign(campaignId);
        if (campaign != null) {
            campaign.receiveDonation(amount);
            totalDonations += amount;
            trustScore += 5; // Increase trust score for consistent donations
            String transactionProof = Blockchain.addTransaction(campaignId, id, amount + " ETH");
            System.out.println("Donation Successful! Transaction Hash: " + transactionProof);
        } else {
            System.out.println("Invalid campaign ID.");
        }
    }

    public static void registerDonor(String id, String name) {
        new Donor(id, name);
    }

    public static void listDonors() {
        List<Donor> sortedDonors = new ArrayList<>(donors.values());
        sortedDonors.sort((a, b) -> Double.compare(b.totalDonations, a.totalDonations)); // Sort by donations

        for (Donor d : sortedDonors) {
            System.out.println("ID: " + d.id + ", Name: " + d.name + 
                ", Total Donations: " + d.totalDonations + " ETH, Trust Score: " + d.trustScore);
        }
    }
}

public class main {
    public static void main(String[] args) {
        Campaign.createCampaign("RESCUE_555", "Emergency Vet Care", "Providing urgent medical treatment", 1.0, "ADMIN");
        Campaign.createCampaign("RESCUE_777", "Animal Shelter Expansion", "Building more shelters", 2.0, "ADMIN");

        Donor.registerDonor("USR_888", "Alice");
        Donor.registerDonor("USR_999", "Bob");

        Donor alice = Donor.donors.get("USR_888");
        Donor bob = Donor.donors.get("USR_999");

        alice.donate("RESCUE_555", 0.5);
        bob.donate("RESCUE_555", 0.6); // Campaign reaches goal

        Campaign.listCampaigns();
        Donor.listDonors();
        
        Campaign campaign = Campaign.getCampaign("RESCUE_555");
        campaign.requestWithdrawal(0.5);
        campaign.approveWithdrawal();
        campaign.approveWithdrawal(); // Executes withdrawal

        Blockchain.printBlockchain();
    }
}
