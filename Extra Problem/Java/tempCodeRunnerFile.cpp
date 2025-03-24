#include <iostream>
#include <vector>
#include <sstream>

using namespace std;

// Simple hash function (for simulation purposes only)
string simpleHash(const string& data) {
    unsigned long hash = 5381;
    for (char c : data) {
        hash = ((hash << 5) + hash) + c;
    }
    stringstream ss;
    ss << "0x" << hex << hash;
    return ss.str();
}

// Blockchain block structure
struct Block {
    int index;
    string previousHash;
    string data;
    string hash;

    Block(int idx, const string& prevHash, const string& transactionData) {
        index = idx;
        previousHash = prevHash;
        data = transactionData;
        hash = simpleHash(to_string(index) + previousHash + data);
    }
};

// Blockchain class
class Blockchain {
private:
    vector<Block> chain;
public:
    Blockchain() {
        chain.push_back(Block(0, "0", "Genesis Block"));
    }

    void addBlock(const string& data) {
        Block newBlock(chain.size(), chain.back().hash, data);
        chain.push_back(newBlock);
    }

    string getLastBlockHash() {
        return chain.back().hash;
    }
};

// Poaching detection system
class PoachingPreventionSystem {
private:
    Blockchain blockchain;
public:
    void detectSuspiciousActivity(const string& cameraID, const string& location, const string& activity) {
        if (activity == "Detected") {
            string evidence = "Camera: " + cameraID + ", Location: " + location + ", Activity: " + activity;
            blockchain.addBlock(evidence);
            string evidenceHash = blockchain.getLastBlockHash();
            generateAlert(evidenceHash);
        }
    }

    void generateAlert(const string& evidenceHash) {
        cout << "{\n";
        cout << "    \"alert_status\": \"Triggered\",\n";
        cout << "    \"ranger_notified\": \"Yes\",\n";
        cout << "    \"evidence_hash\": \"" << evidenceHash << "\"\n";
        cout << "}\n";
    }
};

int main() {
    PoachingPreventionSystem system;
    system.detectSuspiciousActivity("CAM_999", "Serengeti Reserve", "Detected");
    return 0;
}
