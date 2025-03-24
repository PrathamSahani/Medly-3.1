#include <iostream>
#include <vector>
#include <string>
#include <algorithm>

using namespace std;

struct Identifier {
    int siteId;
    int counter;
    Identifier(int site, int cnt): siteId(site), counter(cnt) {}
    Identifier(): siteId(0), counter(0) {}
    bool operator<(const Identifier &other) const {
        if(counter == other.counter) return siteId < other.siteId;
        return counter < other.counter;
    }
    bool operator==(const Identifier &other) const {
        return siteId == other.siteId && counter == other.counter;
    }
};

struct CRDTCharacter {
    char value;
    Identifier id;
    bool visible;
    double posKey;
    CRDTCharacter(char val, Identifier identifier, double key, bool vis = true): value(val), id(identifier), posKey(key), visible(vis) {}
};

enum OperationType { INSERT, DELETE };

struct Operation {
    OperationType type;
    CRDTCharacter crdtChar;
    Operation(OperationType t, const CRDTCharacter &chr): type(t), crdtChar(chr) {}
};

class CRDTDocument {
private:
    vector<CRDTCharacter> doc;
public:
    void integrateInsert(const CRDTCharacter &chr) {
        auto it = doc.begin();
        while(it != doc.end() && (it->posKey < chr.posKey || (it->posKey == chr.posKey && it->id < chr.id))) {
            ++it;
        }
        auto found = find_if(doc.begin(), doc.end(), [&](const CRDTCharacter &c) { return c.id == chr.id; });
        if(found == doc.end()) {
            doc.insert(it, chr);
        }
    }
    void integrateDelete(const Identifier &id) {
        for(auto &chr : doc) {
            if(chr.id == id) {
                chr.visible = false;
                break;
            }
        }
    }
    string getVisibleString() const {
        string res = "";
        for(auto &chr : doc) {
            if(chr.visible) {
                res.push_back(chr.value);
            }
        }
        return res;
    }
    vector<CRDTCharacter> getDocument() const {
        return doc;
    }
};

class Client {
private:
    int siteId;
    int counter;
    CRDTDocument document;
    vector<Operation> localOps;
public:
    Client(int id): siteId(id), counter(0) {}
    Operation performInsert(int pos, char value) {
        counter++;
        Identifier id(siteId, counter);
        string currentStr = document.getVisibleString();
        int len = currentStr.size();
        if(pos > len) pos = len;
        double key = pos;
        CRDTCharacter chr(value, id, key, true);
        Operation op(INSERT, chr);
        document.integrateInsert(chr);
        localOps.push_back(op);
        return op;
    }
    Operation performDelete(int pos) {
        vector<CRDTCharacter> current = document.getDocument();
        int visibleCount = 0;
        Identifier delId(0, 0);
        for(auto &chr : current) {
            if(chr.visible) {
                if(visibleCount == pos) {
                    delId = chr.id;
                    break;
                }
                visibleCount++;
            }
        }
        document.integrateDelete(delId);
        CRDTCharacter dummy(' ', delId, 0, false);
        Operation op(DELETE, dummy);
        localOps.push_back(op);
        return op;
    }
    void receiveOperation(const Operation &op) {
        if(op.type == INSERT) {
            document.integrateInsert(op.crdtChar);
        } else {
            document.integrateDelete(op.crdtChar.id);
        }
    }
    vector<Operation> getAndClearOperations() {
        vector<Operation> ops = localOps;
        localOps.clear();
        return ops;
    }
    string getDocument() {
        return document.getVisibleString();
    }
    int getSiteId() {
        return siteId;
    }
};

class Server {
private:
    vector<Operation> globalOps;
public:
    void receiveOperation(const Operation &op) {
        globalOps.push_back(op);
    }
    vector<Operation> getGlobalOperations() {
        return globalOps;
    }
    void clearGlobalOperations() {
        globalOps.clear();
    }
    void broadcast(vector<Client*>& clients) {
        for(auto &client : clients) {
            for(auto &op : globalOps) {
                if(client->getSiteId() != op.crdtChar.id.siteId) {
                    client->receiveOperation(op);
                }
            }
        }
    }
};

void simulateRound(Server &server, vector<Client*>& clients, int round) {
    vector<Operation> roundOps;
    for(auto client : clients) {
        string doc = client->getDocument();
        int pos = doc.size();
        char ch = 'A' + (round + client->getSiteId());
        Operation op = client->performInsert(pos, ch);
        roundOps.push_back(op);
    }
    if(round % 2 == 0) {
        for(auto client : clients) {
            string doc = client->getDocument();
            if(!doc.empty()) {
                Operation op = client->performDelete(0);
                roundOps.push_back(op);
                break;
            }
        }
    }
    for(auto &op : roundOps) {
        server.receiveOperation(op);
    }
    server.broadcast(clients);
    server.clearGlobalOperations();
}

void simulateExtended(Server &server, vector<Client*>& clients) {
    vector<Operation> ops;
    ops.push_back(clients[0]->performInsert(0, 'H'));
    ops.push_back(clients[0]->performInsert(1, 'e'));
    ops.push_back(clients[0]->performInsert(2, 'l'));
    ops.push_back(clients[0]->performInsert(3, 'l'));
    ops.push_back(clients[0]->performInsert(4, 'o'));
    for(auto &op : ops) {
        server.receiveOperation(op);
    }
    server.broadcast(clients);
    server.clearGlobalOperations();
    
    vector<Operation> ops2;
    ops2.push_back(clients[1]->performInsert(5, ' '));
    ops2.push_back(clients[1]->performInsert(6, 'W'));
    ops2.push_back(clients[1]->performInsert(7, 'o'));
    ops2.push_back(clients[1]->performInsert(8, 'r'));
    ops2.push_back(clients[1]->performInsert(9, 'l'));
    ops2.push_back(clients[1]->performInsert(10, 'd'));
    for(auto &op : ops2) {
        server.receiveOperation(op);
    }
    server.broadcast(clients);
    server.clearGlobalOperations();
    
    vector<Operation> ops3;
    ops3.push_back(clients[2]->performDelete(0));
    for(auto &op : ops3) {
        server.receiveOperation(op);
    }
    server.broadcast(clients);
    server.clearGlobalOperations();
    
    vector<Operation> ops4;
    ops4.push_back(clients[0]->performInsert(5, '!'));
    for(auto &op : ops4) {
        server.receiveOperation(op);
    }
    server.broadcast(clients);
    server.clearGlobalOperations();
}

int main() {
    Server server;
    Client client1(1);
    Client client2(2);
    Client client3(3);
    vector<Client*> clients;
    clients.push_back(&client1);
    clients.push_back(&client2);
    clients.push_back(&client3);
    
    simulateExtended(server, clients);
    
    for (int round = 0; round < 10; round++) {
        simulateRound(server, clients, round);
    }
    
    string finalDoc1 = client1.getDocument();
    string finalDoc2 = client2.getDocument();
    string finalDoc3 = client3.getDocument();
    
    cout << "Client 1 Document: " << finalDoc1 << endl;
    cout << "Client 2 Document: " << finalDoc2 << endl;
    cout << "Client 3 Document: " << finalDoc3 << endl;
    
    for (int i = 0; i < 10; i++) {
        string d1 = client1.getDocument();
        string d2 = client2.getDocument();
        string d3 = client3.getDocument();
        int pos1 = d1.size();
        int pos2 = d2.size();
        int pos3 = d3.size();
        char c1 = '0' + (i % 10);
        char c2 = 'a' + (i % 10);
        char c3 = 'A' + (i % 10);
        Operation op1 = client1.performInsert(pos1, c1);
        Operation op2 = client2.performInsert(pos2, c2);
        Operation op3 = client3.performInsert(pos3, c3);
        server.receiveOperation(op1);
        server.receiveOperation(op2);
        server.receiveOperation(op3);
        server.broadcast(clients);
        server.clearGlobalOperations();
    }
    
    for (int i = 0; i < 5; i++) {
        string d1 = client1.getDocument();
        if(!d1.empty()) {
            Operation op = client1.performDelete(0);
            server.receiveOperation(op);
        }
        string d2 = client2.getDocument();
        if(!d2.empty()) {
            Operation op = client2.performDelete(d2.size()-1);
            server.receiveOperation(op);
        }
        string d3 = client3.getDocument();
        if(!d3.empty()) {
            Operation op = client3.performDelete(d3.size()/2);
            server.receiveOperation(op);
        }
        server.broadcast(clients);
        server.clearGlobalOperations();
    }
    
    for (int i = 0; i < 10; i++) {
        for (auto client : clients) {
            string d = client->getDocument();
            int pos = d.size() / 2;
            char ch = 'Z' - (i % 26);
            Operation op = client->performInsert(pos, ch);
            server.receiveOperation(op);
        }
        server.broadcast(clients);
        server.clearGlobalOperations();
    }
    
    cout << "Final State:" << endl;
    cout << "Client 1: " << client1.getDocument() << endl;
    cout << "Client 2: " << client2.getDocument() << endl;
    cout << "Client 3: " << client3.getDocument() << endl;
    
    for (int i = 0; i < 10; i++) {
        for (auto client : clients) {
            string d = client->getDocument();
            int pos = (d.size() > 0) ? d.size()-1 : 0;
            if(!d.empty()) {
                Operation op = client->performDelete(pos);
                server.receiveOperation(op);
            }
        }
        server.broadcast(clients);
        server.clearGlobalOperations();
    }
    
    cout << "Synchronized Documents:" << endl;
    cout << "Client 1 Document: " << client1.getDocument() << endl;
    cout << "Client 2 Document: " << client2.getDocument() << endl;
    cout << "Client 3 Document: " << client3.getDocument() << endl;
    
    for (int i = 0; i < 10; i++) {
        for (auto client : clients) {
            string d = client->getDocument();
            int pos = d.size() / 2;
            char ch = 'M' + (i % 5);
            Operation op = client->performInsert(pos, ch);
            server.receiveOperation(op);
        }
        server.broadcast(clients);
        server.clearGlobalOperations();
    }
    
    cout << "After Final Rounds:" << endl;
    cout << "Client 1: " << client1.getDocument() << endl;
    cout << "Client 2: " << client2.getDocument() << endl;
    cout << "Client 3: " << client3.getDocument() << endl;
    
    return 0;
}
