// Blockchain-Powered Space Asset Registry & Satellite Coordination
#include <iostream>
#include <vector>
#include <ctime>
#include <cstdlib>
#include <string>
#include <map>
#include <sstream>
#include <iomanip>
#include <cmath>

using namespace std;

// Utility function to get current timestamp
string getCurrentTime() {
    time_t now = time(0);
    tm *ltm = localtime(&now);
    stringstream ss;
    ss << 1900 + ltm->tm_year << "-" 
       << 1 + ltm->tm_mon << "-" 
       << ltm->tm_mday << " " 
       << ltm->tm_hour << ":" 
       << ltm->tm_min << ":" 
       << ltm->tm_sec;
    return ss.str();
}

// Hash Function (Simple Simulation)
string generateHash(string data) {
    hash<string> hasher;
    size_t hashed = hasher(data);
    stringstream ss;
    ss << hex << hashed;
    return ss.str();
}

// Satellite Structure
struct Satellite {
    string id;
    string owner;
    double altitude;
    double longitude;
    double latitude;
    string status;
    string leaseExpiry;

    Satellite(string i, string o, double alt, double lon, double lat, string s, string lease = "N/A") 
        : id(i), owner(o), altitude(alt), longitude(lon), latitude(lat), status(s), leaseExpiry(lease) {}
};

// Blockchain Block
struct Block {
    int index;
    string timestamp;
    string previousHash;
    string hash;
    Satellite satelliteData;

    Block(int idx, string prevHash, Satellite data)
        : index(idx), previousHash(prevHash), satelliteData(data) {
        timestamp = getCurrentTime();
        hash = generateHash(to_string(index) + timestamp + previousHash + data.id);
    }
};

// Blockchain Class
class Blockchain {
private:
    vector<Block> chain;
    map<string, bool> registeredSatellites; // Proof-of-Existence

public:
    Blockchain() {
        // Genesis Block
        Satellite genesisSatellite("GENESIS", "ADMIN", 0, 0, 0, "ACTIVE");
        chain.push_back(Block(0, "0", genesisSatellite));
        registeredSatellites["GENESIS"] = true;
    }

    void registerSatellite(string id, string owner, double altitude, double longitude, double latitude) {
        if (registeredSatellites[id]) {
            cout << "Error: Satellite " << id << " is already registered!\n";
            return;
        }
        Satellite newSatellite(id, owner, altitude, longitude, latitude, "ACTIVE");
        Block newBlock(chain.size(), chain.back().hash, newSatellite);
        chain.push_back(newBlock);
        registeredSatellites[id] = true;
        cout << "Satellite " << id << " registered successfully!\n";
    }

    void leaseSatellite(string id, string lessee, string expiryDate) {
        for (auto &block : chain) {
            if (block.satelliteData.id == id) {
                block.satelliteData.owner = lessee;
                block.satelliteData.leaseExpiry = expiryDate;
                cout << "Satellite " << id << " leased to " << lessee << " until " << expiryDate << "\n";
                return;
            }
        }
        cout << "Error: Satellite " << id << " not found!\n";
    }

    void emergencyDecommission(string id) {
        for (auto &block : chain) {
            if (block.satelliteData.id == id) {
                block.satelliteData.status = "DECOMMISSIONED";
                cout << "Satellite " << id << " has been decommissioned due to an emergency.\n";
                return;
            }
        }
        cout << "Error: Satellite " << id << " not found!\n";
    }

    void displayBlockchain() {
        for (auto &block : chain) {
            cout << "Block #" << block.index << "\n";
            cout << "Timestamp: " << block.timestamp << "\n";
            cout << "Previous Hash: " << block.previousHash << "\n";
            cout << "Hash: " << block.hash << "\n";
            cout << "Satellite ID: " << block.satelliteData.id << "\n";
            cout << "Owner: " << block.satelliteData.owner << "\n";
            cout << "Altitude: " << block.satelliteData.altitude << " km\n";
            cout << "Longitude: " << block.satelliteData.longitude << "\n";
            cout << "Latitude: " << block.satelliteData.latitude << "\n";
            cout << "Status: " << block.satelliteData.status << "\n";
            cout << "Lease Expiry: " << block.satelliteData.leaseExpiry << "\n";
            cout << "---------------------------------------\n";
        }
    }

    void predictOrbit(string id) {
        for (auto &block : chain) {
            if (block.satelliteData.id == id) {
                cout << "Predicted orbit for " << id << ":\n";
                cout << "New Altitude: " << block.satelliteData.altitude + 0.5 << " km\n";
                cout << "New Longitude: " << block.satelliteData.longitude + 0.2 << "\n";
                cout << "New Latitude: " << block.satelliteData.latitude - 0.3 << "\n";
                return;
            }
        }
        cout << "Error: Satellite " << id << " not found!\n";
    }

    void checkCollision() {
        for (size_t i = 0; i < chain.size(); i++) {
            for (size_t j = i + 1; j < chain.size(); j++) {
                if (abs(chain[i].satelliteData.altitude - chain[j].satelliteData.altitude) < 1.0) {
                    cout << "Warning: Possible collision between " 
                         << chain[i].satelliteData.id << " and " 
                         << chain[j].satelliteData.id << "!\n";
                }
            }
        }
    }

    void healthCheck(string id) {
        for (auto &block : chain) {
            if (block.satelliteData.id == id) {
                cout << "Performing health check on " << id << "...\n";
                int healthStatus = rand() % 10; // Simulated check
                if (healthStatus > 2) {
                    cout << "Satellite " << id << " is operational.\n";
                } else {
                    cout << "Warning: Satellite " << id << " is experiencing issues!\n";
                }
                return;
            }
        }
        cout << "Error: Satellite " << id << " not found!\n";
    }

    void disputeResolution(string id) {
        cout << "Initiating dispute resolution for satellite: " << id << endl;
        int votes = 0;
        for (int i = 0; i < 5; i++) { // Multi-node voting system
            votes += (rand() % 2);
        }
        if (votes >= 3) {
            cout << "Verdict: The claim for " << id << " is VALID!\n";
        } else {
            cout << "Verdict: The claim for " << id << " is INVALID!\n";
        }
    }
};

int main() {
    Blockchain spaceRegistry;

    // Register some satellites
    spaceRegistry.registerSatellite("SAT-001", "NASA", 550, 30.5, -45.2);
    spaceRegistry.registerSatellite("SAT-002", "SpaceX", 551, 31.0, -44.5);

    // Lease a satellite
    spaceRegistry.leaseSatellite("SAT-001", "Google", "2026-12-31");

    // Perform health checks
    spaceRegistry.healthCheck("SAT-002");

    // Emergency decommission
    spaceRegistry.emergencyDecommission("SAT-002");

    // Display the blockchain
    spaceRegistry.displayBlockchain();

    return 0;
}
