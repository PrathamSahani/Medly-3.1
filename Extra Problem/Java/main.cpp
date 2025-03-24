// 5. Blockchain-Enabled Wildlife Poaching Prevention System
#include <iostream>
#include <vector>
#include <sstream>
#include <ctime>
#include <map>
#include <iomanip>

using namespace std;

// Advanced Hash Function (Simulated)
string advancedHash(const string& data) {
    unsigned long long hash = 5381;
    for (size_t i = 0; i < data.length(); i++) {
        hash = ((hash << 5) + hash) + (data[i] * (i + 1));
    }
    stringstream ss;
    ss << "0x" << hex << hash;
    return ss.str();
}

// Get current timestamp
string getCurrentTimestamp() {
    time_t now = time(0);
    char buffer[80];
    strftime(buffer, sizeof(buffer), "%Y-%m-%d %H:%M:%S", localtime(&now));
    return string(buffer);
}

// Multi-character XOR Encryption
string encryptData(const string& data, const string& key) {
    string encrypted = data;
    for (size_t i = 0; i < data.size(); i++) {
        encrypted[i] = data[i] ^ key[i % key.size()];
    }
    return encrypted;
}

// Blockchain Block Structure
struct Block {
    int index;
    string previousHash;
    string data;
    string timestamp;
    string hash;
    vector<string> signatures;

    Block(int idx, const string& prevHash, const string& transactionData, const string& key) {
        index = idx;
        previousHash = prevHash;
        data = encryptData(transactionData, key);
        timestamp = getCurrentTimestamp();
        hash = advancedHash(to_string(index) + previousHash + data + timestamp);
    }

    void addSignature(const string& rangerName) {
        signatures.push_back(rangerName);
    }
};

// Blockchain Class
class Blockchain {
private:
    vector<Block> chain;
    string encryptionKey;

public:
    Blockchain(const string& key) : encryptionKey(key) {
        chain.push_back(Block(0, "0", "Genesis Block", encryptionKey));
    }

    void addBlock(const string& data) {
        Block newBlock(chain.size(), chain.back().hash, data, encryptionKey);
        chain.push_back(newBlock);
    }

    string getLastBlockHash() {
        return chain.back().hash;
    }

    void verifyIntegrity() {
        for (size_t i = 1; i < chain.size(); i++) {
            string expectedHash = advancedHash(to_string(chain[i].index) + chain[i].previousHash + chain[i].data + chain[i].timestamp);
            if (expectedHash != chain[i].hash || chain[i].previousHash != chain[i - 1].hash) {
                cout << "Blockchain integrity compromised at block " << i << "!\n";
                return;
            }
        }
        cout << "Blockchain integrity verified.\n";
    }

    void displayChain() {
        for (const auto& block : chain) {
            cout << "Block " << block.index << ":\n";
            cout << "    Previous Hash: " << block.previousHash << "\n";
            cout << "    Data: " << encryptData(block.data, encryptionKey) << " (Decrypted)\n";
            cout << "    Timestamp: " << block.timestamp << "\n";
            cout << "    Hash: " << block.hash << "\n";
            cout << "    Signatures: ";
            for (const auto& sig : block.signatures) {
                cout << sig << " ";
            }
            cout << "\n\n";
        }
    }
};

// Ranger Structure
struct Ranger {
    string id;
    string name;
    string location;
    string gpsCoordinates;
    vector<string> patrolLogs;
};

// Poacher Structure
struct Poacher {
    string name;
    string description;
    int incidents;
    vector<string> logs;
};

// Poaching Prevention System
class PoachingPreventionSystem {
private:
    Blockchain blockchain;
    vector<Ranger> rangers;
    map<string, Poacher> poacherBlacklist;

public:
    PoachingPreventionSystem() : blockchain("SecureKey2025") {
        rangers.push_back({"R001", "John Doe", "Serengeti Reserve", "GPS: -2.154,34.685"});
        rangers.push_back({"R002", "Alice Smith", "Amazon Rainforest", "GPS: -3.465, -62.215"});
    }

    void detectSuspiciousActivity(const string& cameraID, const string& location, const string& activityLevel, const string& gpsCoords) {
        string severity = (activityLevel == "Confirmed") ? "High" : "Medium";
        string evidence = "Camera: " + cameraID + ", Location: " + location + ", GPS: " + gpsCoords +
                          ", Activity Level: " + activityLevel + ", Severity: " + severity +
                          ", Time: " + getCurrentTimestamp();
        blockchain.addBlock(evidence);
        alertRanger(location, blockchain.getLastBlockHash(), severity);
    }

    void rangerReport(const string& rangerID, const string& details) {
        for (auto& ranger : rangers) {
            if (ranger.id == rangerID) {
                string report = "Ranger: " + ranger.name + ", Location: " + ranger.location + ", Report: " + details + ", Time: " + getCurrentTimestamp();
                blockchain.addBlock(report);
                ranger.patrolLogs.push_back(report);
                cout << "Ranger report added to blockchain.\n";
                return;
            }
        }
        cout << "Ranger ID not found.\n";
    }

    void alertRanger(const string& location, const string& evidenceHash, const string& severity) {
        string assignedRanger = "None";
        string rangerGPS = "Unknown";

        for (const auto& ranger : rangers) {
            if (ranger.location == location) {
                assignedRanger = ranger.name;
                rangerGPS = ranger.gpsCoordinates;
                break;
            }
        }

        cout << "{\n";
        cout << "    \"alert_status\": \"Triggered\",\n";
        cout << "    \"severity\": \"" << severity << "\",\n";
        cout << "    \"ranger_notified\": \"" << assignedRanger << "\",\n";
        cout << "    \"ranger_gps\": \"" << rangerGPS << "\",\n";
        cout << "    \"evidence_hash\": \"" << evidenceHash << "\"\n";
        cout << "}\n";
    }

    void addPoacherToBlacklist(const string& name, const string& description) {
        if (poacherBlacklist.find(name) != poacherBlacklist.end()) {
            poacherBlacklist[name].incidents += 1;
            poacherBlacklist[name].logs.push_back(getCurrentTimestamp() + ": New incident reported.");
        } else {
            poacherBlacklist[name] = {name, description, 1, {getCurrentTimestamp() + ": Added to blacklist."}};
        }
        cout << "Poacher " << name << " added to the blacklist.\n";
    }

    void displayBlacklist() {
        cout << "\nPoacher Blacklist:\n";
        for (const auto& entry : poacherBlacklist) {
            cout << "Name: " << entry.first << ", Description: " << entry.second.description
                 << ", Incidents: " << entry.second.incidents << "\n";
            cout << "    Incident Logs:\n";
            for (const auto& log : entry.second.logs) {
                cout << "        - " << log << "\n";
            }
        }
    }

    void displayIncidentHistory() {
        cout << "\nIncident History:\n";
        blockchain.displayChain();
    }

    void verifySystemIntegrity() {
        blockchain.verifyIntegrity();
    }
};

int main() {
    PoachingPreventionSystem system;

    system.detectSuspiciousActivity("CAM_101", "Serengeti Reserve", "Suspicious", "GPS: -2.154,34.685");
    system.detectSuspiciousActivity("CAM_205", "Amazon Rainforest", "Confirmed", "GPS: -3.465, -62.215");

    system.rangerReport("R001", "Spotted illegal traps near watering hole.");

    system.addPoacherToBlacklist("Jack Hunter", "Known for illegal hunting.");

    system.displayIncidentHistory();
    system.displayBlacklist();
    system.verifySystemIntegrity();

    return 0;
}
