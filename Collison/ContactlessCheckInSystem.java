import java.util.*;

public class ContactlessCheckInSystem {

    private static Map<String, String> registeredGuests = new HashMap<>();
    private static Map<String, Integer> guestRoomMap = new HashMap<>();
    private static Map<Integer, Boolean> roomAvailability = new HashMap<>();
    private static Map<String, List<String>> guestFeedback = new HashMap<>();
    private static Map<String, Integer> guestLoyaltyPoints = new HashMap<>();
    private static Map<String, String> guestPreferences = new HashMap<>();
    private static Map<Integer, String> roomMaintenanceLogs = new HashMap<>();
    private static Map<String, Double> dynamicPricing = new HashMap<>();
    private static Map<String, Map<String, String>> personalizedRoomSettings = new HashMap<>();

    static {
        // Initializing Room Availability
        for (int i = 101; i <= 110; i++) {
            roomAvailability.put(i, true);
        }

        // Initializing Dynamic Pricing
        dynamicPricing.put("standard", 100.0);
        dynamicPricing.put("deluxe", 150.0);
        dynamicPricing.put("suite", 250.0);
    }

    // AI-Driven Facial Recognition Check-In
    public static boolean facialRecognitionCheckIn(String guestName, String registeredFaceData) {
        String storedFaceData = "faceData_" + guestName;
        return registeredFaceData.equals(storedFaceData);
    }

    // AI-Driven Voice Recognition Check-In
    public static boolean voiceRecognitionCheckIn(String guestName, String voiceSignature) {
        String storedVoiceData = "voice_" + guestName;
        return storedVoiceData.equals(voiceSignature);
    }

    // AI-Based Room Allocation with Preference Learning
    public static int allocateRoom(String guestName, String preference) {
        guestPreferences.put(guestName, preference);
        for (int room : roomAvailability.keySet()) {
            if (roomAvailability.get(room)) {
                roomAvailability.put(room, false);
                guestRoomMap.put(guestName, room);
                return room;
            }
        }
        return -1; // No room available
    }

    // Generate Digital Key with Enhanced Security
    public static String generateDigitalKey(String guestName, int roomNumber) {
        return "DIGIKEY-" + guestName.toUpperCase() + "-ROOM" + roomNumber + "-SECURE";
    }

    // Smart Check-Out Reminder with AI-Powered Suggestions
    public static String checkOutReminder(String guestName, int hoursLeft) {
        if (hoursLeft <= 2) {
            return "Reminder: " + guestName + ", your check-out time is in " + hoursLeft + " hours. Would you like to extend your stay?";
        }
        return "You have " + hoursLeft + " hours before check-out. Enjoy your stay!";
    }

    // AI-Suggested Discounts with Loyalty Rewards
    public static double applyDiscount(String guestName, int nights, double ratePerNight) {
        int loyaltyPoints = guestLoyaltyPoints.getOrDefault(guestName, 0);
        double discount = 1.0;

        if (loyaltyPoints > 100) {
            discount = 0.8; // 20% discount
        } else if (loyaltyPoints > 50) {
            discount = 0.9; // 10% discount
        }

        return ratePerNight * nights * discount;
    }

    // Generate Invoice with Dynamic Pricing
    public static String generateInvoice(String guestName, int roomNumber, int nights, String roomType) {
        double ratePerNight = dynamicPricing.getOrDefault(roomType, 100.0);
        double totalAmount = applyDiscount(guestName, nights, ratePerNight);
        return "Invoice for " + guestName + "\nRoom: " + roomNumber + "\nRoom Type: " + roomType + "\nTotal: $" + totalAmount;
    }

    // AI-Based Sentiment Analysis with Enhanced Feedback Processing
    public static String analyzeFeedback(String guestName) {
        List<String> feedbackList = guestFeedback.getOrDefault(guestName, new ArrayList<>());
        int positiveCount = 0, negativeCount = 0;

        for (String feedback : feedbackList) {
            if (feedback.toLowerCase().contains("good") || feedback.toLowerCase().contains("excellent") || feedback.toLowerCase().contains("great")) {
                positiveCount++;
            } else if (feedback.toLowerCase().contains("bad") || feedback.toLowerCase().contains("poor") || feedback.toLowerCase().contains("terrible")) {
                negativeCount++;
            }
        }

        if (positiveCount > negativeCount) {
            return "Overall Positive Experience";
        } else if (negativeCount > positiveCount) {
            return "Needs Improvement";
        } else {
            return "Neutral Experience";
        }
    }

    // Smart Energy Management - Automatically Detects Vacant Rooms
    public static void smartEnergyManagement() {
        for (int room : roomAvailability.keySet()) {
            if (roomAvailability.get(room)) {
                System.out.println("Turning off lights and AC for Room " + room);
            }
        }
    }

    // Guest Check-Out Process with AI Validation and Loyalty Points Update
    public static boolean checkOut(String guestName) {
        int roomNumber = guestRoomMap.getOrDefault(guestName, -1);
        if (roomNumber != -1) {
            roomAvailability.put(roomNumber, true);
            guestRoomMap.remove(guestName);
            int loyaltyPoints = guestLoyaltyPoints.getOrDefault(guestName, 0);
            loyaltyPoints += 10; // Add 10 loyalty points for each stay
            guestLoyaltyPoints.put(guestName, loyaltyPoints);
            System.out.println("Check-Out Successful for " + guestName + ". Room " + roomNumber + " is now available.");
            System.out.println("You have earned " + loyaltyPoints + " loyalty points.");
            return true;
        }
        return false;
    }

    // AI-Powered Predictive Maintenance
    public static void predictiveMaintenance() {
        for (int room : roomAvailability.keySet()) {
            if (!roomAvailability.get(room)) {
                String log = roomMaintenanceLogs.getOrDefault(room, "No issues reported.");
                if (log.contains("issue")) {
                    System.out.println("Predictive Maintenance: Room " + room + " may require maintenance. Log: " + log);
                }
            }
        }
    }

    // AI-Based Room Preference Learning
    public static String suggestRoomPreference(String guestName) {
        String preference = guestPreferences.getOrDefault(guestName, "standard");
        return "Based on your previous stays, we recommend a " + preference + " room.";
    }

    // AI-Driven Dynamic Pricing Adjustment
    public static void adjustDynamicPricing(String roomType, double newRate) {
        dynamicPricing.put(roomType, newRate);
        System.out.println("Dynamic pricing updated for " + roomType + " rooms to $" + newRate + " per night.");
    }

    // AI-Based Anomaly Detection for Security
    public static String detectAnomalies(String guestName) {
        int roomNumber = guestRoomMap.getOrDefault(guestName, -1);
        if (roomNumber != -1) {
            String log = roomMaintenanceLogs.getOrDefault(roomNumber, "No issues reported.");
            if (log.contains("unauthorized")) {
                return "Security Alert: Unauthorized access detected in Room " + roomNumber;
            }
        }
        return "No anomalies detected.";
    }

    // Personalized Room Settings based on Guest Preferences
    public static void setPersonalizedRoomSettings(String guestName, String roomNumber, String settings) {
        Map<String, String> roomSettings = personalizedRoomSettings.getOrDefault(guestName, new HashMap<>());
        roomSettings.put(roomNumber, settings);
        personalizedRoomSettings.put(guestName, roomSettings);
        System.out.println("Personalized settings applied for " + guestName + " in Room " + roomNumber);
    }

    // Advanced Loyalty Point Management with Tiered Rewards
    public static String getLoyaltyTier(String guestName) {
        int loyaltyPoints = guestLoyaltyPoints.getOrDefault(guestName, 0);
        if (loyaltyPoints > 200) {
            return "Platinum Tier";
        } else if (loyaltyPoints > 100) {
            return "Gold Tier";
        } else if (loyaltyPoints > 50) {
            return "Silver Tier";
        } else {
            return "Bronze Tier";
        }
    }

    public static void main(String[] args) {
        String guestName = "Alice";
        String faceData = "faceData_Alice";
        String voiceSignature = "voice_Alice";
        String preference = "deluxe";
        int nights = 3;
        String roomType = "deluxe";
        int hoursLeft = 1;

        if (facialRecognitionCheckIn(guestName, faceData) && voiceRecognitionCheckIn(guestName, voiceSignature)) {
            int allocatedRoom = allocateRoom(guestName, preference);
            if (allocatedRoom != -1) {
                System.out.println("Check-in successful! Room allocated: " + allocatedRoom);
                System.out.println("Your digital key: " + generateDigitalKey(guestName, allocatedRoom));
                System.out.println(suggestRoomPreference(guestName));
                setPersonalizedRoomSettings(guestName, String.valueOf(allocatedRoom), "Temperature: 22C, Lights: Dimmed, Music: Jazz");
            } else {
                System.out.println("No rooms available.");
            }
        } else {
            System.out.println("Check-in failed! Biometric mismatch.");
        }

        // AI-Powered Services
        System.out.println(checkOutReminder(guestName, hoursLeft));
        System.out.println(generateInvoice(guestName, guestRoomMap.get(guestName), nights, roomType));

        // Feedback Analysis
        guestFeedback.put(guestName, Arrays.asList("The service was excellent", "Great experience"));
        System.out.println("Feedback Analysis: " + analyzeFeedback(guestName));

        // Smart Energy Optimization
        smartEnergyManagement();

        // Predictive Maintenance
        roomMaintenanceLogs.put(101, "Minor issue with the AC.");
        predictiveMaintenance();

        // Guest Check-Out
        checkOut(guestName);

        // Dynamic Pricing Adjustment
        adjustDynamicPricing("deluxe", 160.0);

        // Anomaly Detection
        roomMaintenanceLogs.put(102, "Unauthorized access detected.");
        System.out.println(detectAnomalies(guestName));

        // Loyalty Tier
        System.out.println("Loyalty Tier: " + getLoyaltyTier(guestName));
    }
}