import java.util.*;

class Customer implements Comparable<Customer> {
    private int tokenNumber;
    private String name;
    private boolean isPriority; // Priority customer flag
    private String phoneNumber; // For real-time notifications

    public Customer(int tokenNumber, String name, boolean isPriority, String phoneNumber) {
        this.tokenNumber = tokenNumber;
        this.name = name;
        this.isPriority = isPriority;
        this.phoneNumber = phoneNumber;
    }

    public int getTokenNumber() {
        return tokenNumber;
    }

    public String getName() {
        return name;
    }

    public boolean isPriority() {
        return isPriority;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    @Override
    public int compareTo(Customer other) {
        // Priority customers are served first
        if (this.isPriority && !other.isPriority) {
            return -1;
        } else if (!this.isPriority && other.isPriority) {
            return 1;
        } else {
            return Integer.compare(this.tokenNumber, other.tokenNumber);
        }
    }
}

class Vendor {
    private String name;
    private int baseServiceTimePerOrder; // Base time in minutes
    private int ordersCompleted;
    private int totalServiceTime;
    private double dynamicServiceTimeFactor; // Adjusts service time based on queue size
    private double customerSatisfactionScore; // Based on feedback

    public Vendor(String name, int baseServiceTimePerOrder) {
        this.name = name;
        this.baseServiceTimePerOrder = baseServiceTimePerOrder;
        this.ordersCompleted = 0;
        this.totalServiceTime = 0;
        this.dynamicServiceTimeFactor = 1.0;
        this.customerSatisfactionScore = 5.0; // Default score
    }

    public String getName() {
        return name;
    }

    public int estimateWaitTime(int queueSize) {
        // Adjust service time dynamically based on queue size
        int adjustedServiceTime = (int) (baseServiceTimePerOrder * dynamicServiceTimeFactor);
        return queueSize * adjustedServiceTime;
    }

    public void completeOrder(int feedbackScore) {
        ordersCompleted++;
        totalServiceTime += baseServiceTimePerOrder * dynamicServiceTimeFactor;
        updateCustomerSatisfaction(feedbackScore);
        adjustServiceTimeFactor();
    }

    private void updateCustomerSatisfaction(int feedbackScore) {
        // Update satisfaction score based on feedback
        customerSatisfactionScore = (customerSatisfactionScore * (ordersCompleted - 1) + feedbackScore) / ordersCompleted;
    }

    private void adjustServiceTimeFactor() {
        // Increase service time factor if queue is too long
        if (ordersCompleted % 5 == 0 && dynamicServiceTimeFactor < 2.0) {
            dynamicServiceTimeFactor += 0.1;
        }
    }

    public double getAverageServiceTime() {
        return ordersCompleted == 0 ? 0 : (double) totalServiceTime / ordersCompleted;
    }

    public double getDynamicServiceTimeFactor() {
        return dynamicServiceTimeFactor;
    }

    public double getCustomerSatisfactionScore() {
        return customerSatisfactionScore;
    }
}

class VirtualQueue {
    private PriorityQueue<Customer> queue;
    private Vendor vendor;
    private int tokenCounter;
    private List<Integer> historicalQueueSizes; // For demand prediction
    private String weatherCondition; // Weather impact analysis

    public VirtualQueue(Vendor vendor) {
        this.queue = new PriorityQueue<>();
        this.vendor = vendor;
        this.tokenCounter = 1;
        this.historicalQueueSizes = new ArrayList<>();
        this.weatherCondition = "Sunny"; // Default weather
    }

    public void addCustomer(String customerName, boolean isPriority, String phoneNumber) {
        Customer newCustomer = new Customer(tokenCounter++, customerName, isPriority, phoneNumber);
        queue.add(newCustomer);
        historicalQueueSizes.add(queue.size());
        System.out.println("Token " + newCustomer.getTokenNumber() + " assigned to " + customerName +
                (isPriority ? " (Priority)" : ""));
        System.out.println("Estimated Wait Time: " + vendor.estimateWaitTime(queue.size()) + " minutes");
        sendNotification(newCustomer, "Your token has been assigned. Estimated wait time: " +
                vendor.estimateWaitTime(queue.size()) + " minutes.");
    }

    public void serveNextCustomer(int feedbackScore) {
        if (queue.isEmpty()) {
            System.out.println("No customers in queue.");
            return;
        }
        Customer current = queue.poll();
        System.out.println("Serving Order: Token " + current.getTokenNumber() + " for " + current.getName() +
                (current.isPriority() ? " (Priority)" : ""));
        vendor.completeOrder(feedbackScore);
        voiceAlert(current.getName());
        sendNotification(current, "Your order is ready! Please collect it.");
    }

    public void showQueueStatus() {
        if (queue.isEmpty()) {
            System.out.println("Queue is empty.");
            return;
        }
        System.out.println("Current Queue:");
        for (Customer c : queue) {
            System.out.println("Token " + c.getTokenNumber() + " - " + c.getName() +
                    (c.isPriority() ? " (Priority)" : ""));
        }
        System.out.println("Estimated Wait Time for last token: " + vendor.estimateWaitTime(queue.size()) + " minutes");
    }

    private void voiceAlert(String customerName) {
        System.out.println("Voice Alert: Order is ready for " + customerName + "!");
    }

    private void sendNotification(Customer customer, String message) {
        System.out.println("Notification sent to " + customer.getPhoneNumber() + ": " + message);
    }

    public void resetQueue() {
        queue.clear();
        tokenCounter = 1;
        System.out.println("Queue has been reset.");
    }

    public void predictDemand() {
        if (historicalQueueSizes.isEmpty()) {
            System.out.println("Insufficient data for demand prediction.");
            return;
        }
        int averageQueueSize = historicalQueueSizes.stream().mapToInt(Integer::intValue).sum() / historicalQueueSizes.size();
        System.out.println("Predicted demand based on historical data: Average queue size = " + averageQueueSize);
    }

    public void setWeatherCondition(String weatherCondition) {
        this.weatherCondition = weatherCondition;
        System.out.println("Weather condition updated to: " + weatherCondition);
        adjustServiceTimeForWeather();
    }

    private void adjustServiceTimeForWeather() {
        switch (weatherCondition) {
            case "Rainy":
                vendor.completeOrder(3); // Simulate slower service
                System.out.println("Service time increased due to rainy weather.");
                break;
            case "Sunny":
                System.out.println("Normal service time maintained.");
                break;
            default:
                System.out.println("No significant impact on service time.");
        }
    }
}

public class AIQueueSystem {
    public static void main(String[] args) {
        Vendor vendor = new Vendor("Tasty Bites", 5);
        VirtualQueue queue = new VirtualQueue(vendor);

        // Add customers with and without priority
        queue.addCustomer("Alice", false, "1234567890");
        queue.addCustomer("Bob", true, "9876543210"); // Priority customer
        queue.addCustomer("Charlie", false, "5555555555");
        queue.addCustomer("Diana", true, "1111111111"); // Priority customer

        queue.showQueueStatus();

        // Serve customers with feedback
        queue.serveNextCustomer(4); // Feedback score: 4
        queue.serveNextCustomer(5); // Feedback score: 5

        queue.showQueueStatus();

        // Add more customers
        queue.addCustomer("Eve", false, "2222222222");
        queue.addCustomer("Frank", true, "3333333333"); // Priority customer

        queue.showQueueStatus();

        // Serve remaining customers
        queue.serveNextCustomer(3); // Feedback score: 3
        queue.serveNextCustomer(5); // Feedback score: 5
        queue.serveNextCustomer(4); // Feedback score: 4

        queue.showQueueStatus();

        // Vendor performance analytics
        System.out.println("Vendor Performance Analytics:");
        System.out.println("Average Service Time: " + vendor.getAverageServiceTime() + " minutes per order");
        System.out.println("Dynamic Service Time Factor: " + vendor.getDynamicServiceTimeFactor());
        System.out.println("Customer Satisfaction Score: " + vendor.getCustomerSatisfactionScore());

        // Predict demand
        queue.predictDemand();

        // Update weather condition
        queue.setWeatherCondition("Rainy");

        // Reset queue for a new batch of customers
        queue.resetQueue();

        // Add new customers after reset
        queue.addCustomer("Grace", false, "4444444444");
        queue.addCustomer("Henry", true, "6666666666"); // Priority customer

        queue.showQueueStatus();
    }
}