import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

class ApiRequest {
    private String userId;
    private String endpoint;
    private int sequenceId; 
    private int payloadSize; 

    public ApiRequest(String userId, String endpoint, int sequenceId, int payloadSize) {
        this.userId = userId;
        this.endpoint = endpoint;
        this.sequenceId = sequenceId;
        this.payloadSize = payloadSize;
    }

    public String getUserId() {
        return userId;
    }

    public String getEndpoint() {
        return endpoint;
    }

    public int getSequenceId() {
        return sequenceId;
    }

    public int getPayloadSize() {
        return payloadSize;
    }
}

class ApiUser {
    private String userId;
    private int requestCount;
    private int lastSequenceId;

    public ApiUser(String userId) {
        this.userId = userId;
        this.requestCount = 0;
        this.lastSequenceId = -1;
    }

    public void incrementRequestCount() {
        requestCount++;
    }

    public int getRequestCount() {
        return requestCount;
    }

    public String getUserId() {
        return userId;
    }

    public int getLastSequenceId() {
        return lastSequenceId;
    }

    public void setLastSequenceId(int seq) {
        this.lastSequenceId = seq;
    }
}

class RateLimiter {
    private Map<String, ApiUser> userMap;
    private int baseLimit;
    private int dynamicLimit;

    public RateLimiter(int baseLimit) {
        this.userMap = new HashMap<>();
        this.baseLimit = baseLimit;
        this.dynamicLimit = baseLimit;
    }

    public boolean allowRequest(ApiRequest request) {
        ApiUser user = userMap.get(request.getUserId());
        if (user == null) {
            user = new ApiUser(request.getUserId());
            userMap.put(request.getUserId(), user);
        }
        if (user.getLastSequenceId() != -1) {
            int gap = request.getSequenceId() - user.getLastSequenceId();
            if (gap != 1) {
                dynamicLimit = Math.max(1, dynamicLimit - 1);
            } else {
                if (dynamicLimit < baseLimit) {
                    dynamicLimit++;
                }
            }
        }
        if (user.getRequestCount() >= dynamicLimit) {
            return false;
        }
        user.incrementRequestCount();
        user.setLastSequenceId(request.getSequenceId());
        return true;
    }

    public void resetDynamicLimit() {
        dynamicLimit = baseLimit;
    }
    
    public int getDynamicLimit() {
        return dynamicLimit;
    }
}

class FraudDetector {
    private double fraudThreshold;
    private Map<String, Double> userFraudScores;

    public FraudDetector(double threshold) {
        this.fraudThreshold = threshold;
        this.userFraudScores = new HashMap<>();
    }

    public double analyzeRequest(ApiRequest request) {
        double score = (request.getPayloadSize() / 100.0) + ((request.getSequenceId() % 5) * 0.1);
        double prevScore = userFraudScores.getOrDefault(request.getUserId(), 0.0);
        double newScore = (prevScore + score) / 2.0;
        userFraudScores.put(request.getUserId(), newScore);
        return newScore;
    }

    public boolean isFraudulent(double score) {
        return score >= fraudThreshold;
    }
    
    public void updateFraudThreshold(double newThreshold) {
        this.fraudThreshold = newThreshold;
    }
      public double getUserFraudScore(String userId) {
        return userFraudScores.getOrDefault(userId, 0.0);
    }
}

class RequestLogger {
    public void log(String message) {
        System.out.println(message);
    }
}

class SpamProtectionSystem {
    private RateLimiter rateLimiter;
    private FraudDetector fraudDetector;
    private RequestLogger logger;

    public SpamProtectionSystem(int baseLimit, double fraudThreshold) {
        this.rateLimiter = new RateLimiter(baseLimit);
        this.fraudDetector = new FraudDetector(fraudThreshold);
        this.logger = new RequestLogger();
    }

    public void processRequests(List<ApiRequest> requests) {
        logger.log("Starting processing of API requests.");
        for (ApiRequest request : requests) {
            logger.log("--------------------------------------------------");
            logger.log("Processing request for User: " + request.getUserId() +
                       " | Endpoint: " + request.getEndpoint() +
                       " | Sequence: " + request.getSequenceId() +
                       " | Payload: " + request.getPayloadSize());
            
            boolean allowed = rateLimiter.allowRequest(request);
            if (!allowed) {
                logger.log("Request denied by rate limiter for user: " + request.getUserId() +
                           ". Current dynamic limit: " + rateLimiter.getDynamicLimit());
                continue;
            }
            
            double fraudScore = fraudDetector.analyzeRequest(request);
            logger.log("Computed fraud score for user " + request.getUserId() + ": " + fraudScore);
            if (fraudDetector.isFraudulent(fraudScore)) {
                logger.log("ALERT: Request flagged as fraudulent for user: " + request.getUserId());
            } else {
                logger.log("Request approved for user: " + request.getUserId());
            }
        }
        logger.log("Completed processing all requests.");
    }
    
    public void scheduledReset() {
        logger.log("Performing scheduled reset of dynamic limits.");
        rateLimiter.resetDynamicLimit();
    }
    
    public void updateSystemParameters(int newBaseLimit, double newFraudThreshold) {
        logger.log("Updating system parameters: New Base Limit = " + newBaseLimit +
                   ", New Fraud Threshold = " + newFraudThreshold);
        this.rateLimiter = new RateLimiter(newBaseLimit);
        this.fraudDetector.updateFraudThreshold(newFraudThreshold);
    }
    
    public RequestLogger getLogger() {
        return logger;
    }
}

public class Main11 {
    public static void main(String[] args) {
        SpamProtectionSystem system = new SpamProtectionSystem(5, 0.5);
        List<ApiRequest> requests = new ArrayList<>();
        
        requests.add(new ApiRequest("user1", "/api/data", 1, 120));
        requests.add(new ApiRequest("user1", "/api/data", 2, 110));
        requests.add(new ApiRequest("user2", "/api/login", 1, 200));
        requests.add(new ApiRequest("user1", "/api/data", 4, 130)); 
        requests.add(new ApiRequest("user3", "/api/info", 1, 90));
        requests.add(new ApiRequest("user2", "/api/login", 2, 210));
        requests.add(new ApiRequest("user3", "/api/info", 2, 80));
        requests.add(new ApiRequest("user1", "/api/data", 5, 100));
        requests.add(new ApiRequest("user2", "/api/login", 3, 205));
        requests.add(new ApiRequest("user3", "/api/info", 3, 95));
        requests.add(new ApiRequest("user4", "/api/status", 1, 300));
        requests.add(new ApiRequest("user4", "/api/status", 2, 310));
        requests.add(new ApiRequest("user4", "/api/status", 3, 320));
        requests.add(new ApiRequest("user5", "/api/report", 1, 150));
        requests.add(new ApiRequest("user5", "/api/report", 2, 160));
        requests.add(new ApiRequest("user5", "/api/report", 4, 170)); 
        requests.add(new ApiRequest("user6", "/api/data", 1, 115));
        requests.add(new ApiRequest("user6", "/api/data", 2, 118));
        requests.add(new ApiRequest("user6", "/api/data", 3, 112));
        requests.add(new ApiRequest("user7", "/api/metrics", 1, 400));
        requests.add(new ApiRequest("user7", "/api/metrics", 2, 410));
        requests.add(new ApiRequest("user7", "/api/metrics", 3, 420));
        requests.add(new ApiRequest("user8", "/api/analytics", 1, 500));
        requests.add(new ApiRequest("user8", "/api/analytics", 2, 510));
        requests.add(new ApiRequest("user8", "/api/analytics", 3, 520));
        requests.add(new ApiRequest("user9", "/api/data", 1, 125));
        requests.add(new ApiRequest("user9", "/api/data", 2, 135));
        requests.add(new ApiRequest("user10", "/api/data", 1, 140));
        requests.add(new ApiRequest("user10", "/api/data", 3, 145)); 
        requests.add(new ApiRequest("user10", "/api/data", 4, 150));
        
        system.processRequests(requests);
        system.updateSystemParameters(6, 0.6);
        system.getLogger().log("System parameters updated. Reprocessing requests after reset.");
        
        system.scheduledReset();
        system.processRequests(requests);
    }
}
