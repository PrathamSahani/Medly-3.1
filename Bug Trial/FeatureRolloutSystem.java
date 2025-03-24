import java.util.concurrent.atomic.*;
import java.util.*;
import java.util.concurrent.locks.ReentrantLock;
import java.util.concurrent.locks.Lock;
import java.util.concurrent.*;
import java.util.logging.Logger;
import java.util.logging.Level;

import java.util.Properties;
import java.io.InputStream;
import java.io.IOException;

public class FeatureRolloutSystem {

    private static final AtomicBoolean featureEnabled = new AtomicBoolean(false);
    private static final AtomicInteger totalUsers = new AtomicInteger(0);
    private static final AtomicInteger testGroupUsers = new AtomicInteger(0);
    private static final AtomicInteger successCount = new AtomicInteger(0);
    private static final AtomicInteger failureCount = new AtomicInteger(0);
    private static final ReentrantLock lock = new ReentrantLock();
    private static final Logger logger = Logger.getLogger(FeatureRolloutSystem.class.getName());
    private static final CopyOnWriteArrayList<FeatureRolloutObserver> observers = new CopyOnWriteArrayList<>();

    private static final MetricsAggregator metricsAggregator = new MetricsAggregator();
    private static final MonitoringService monitoringService = new MonitoringService();
    private static final Properties configProperties = new Properties();

    private static final double FAILURE_THRESHOLD = 0.4;
    public interface FeatureRolloutObserver {
        void onFeatureEnabled();
        void onFeatureDisabled();
    }

    public static class DefaultObserver implements FeatureRolloutObserver {
        private String observerName;

        public DefaultObserver(String name) {
            this.observerName = name;
        }

        @Override
        public void onFeatureEnabled() {
            logger.info("Observer " + observerName + ": Feature has been enabled.");
        }

        @Override
        public void onFeatureDisabled() {
            logger.info("Observer " + observerName + ": Feature has been disabled.");
        }
    }
    public static class ConfigurationManager {
        public static void loadConfiguration() {
            lock.lock();
            try {
                logger.info("Loading configuration from properties file...");
                InputStream input = FeatureRolloutSystem.class.getResourceAsStream("/feature.properties");
                if (input != null) {
                    try {
                        configProperties.load(input);
                        String featureFlag = configProperties.getProperty("feature.enabled", "false");
                        boolean enabled = Boolean.parseBoolean(featureFlag);
                        featureEnabled.set(enabled);
                        logger.info("Configuration loaded. Feature enabled: " + featureEnabled.get());
                    } catch (IOException e) {
                        logger.log(Level.SEVERE, "Error loading configuration", e);
                    } finally {
                        try {
                            input.close();
                        } catch (IOException e) {
                            logger.log(Level.WARNING, "Error closing configuration stream", e);
                        }
                    }
                } else {
                    logger.warning("Configuration file not found. Using default settings.");
                }
            } finally {
                lock.unlock();
            }
        }
    }
    public static class MetricsAggregator {
        private ConcurrentHashMap<String, AtomicInteger> metricMap = new ConcurrentHashMap<>();

        public MetricsAggregator() {
            metricMap.put("success", new AtomicInteger(0));
            metricMap.put("failure", new AtomicInteger(0));
        }

        public void addSuccess(int count) {
            metricMap.get("success").addAndGet(count);
        }

        public void addFailure(int count) {
            metricMap.get("failure").addAndGet(count);
        }

        public int getSuccess() {
            return metricMap.get("success").get();
        }

        public int getFailure() {
            return metricMap.get("failure").get();
        }

        public String getAggregatedMetrics() {
            return "Aggregated Metrics -> Success: " + getSuccess() + ", Failure: " + getFailure();
        }
    }

    public static class MonitoringService {
        public void sendMetrics(String metrics) {
            lock.lock();
            try {
                logger.info("Sending metrics to external monitoring system: " + metrics);
            } finally {
                lock.unlock();
            }
        }
    }
    public static class AnalyticsEngine {
        public void computeDetailedAnalytics() {
            lock.lock();
            try {
                int successes = successCount.get();
                int failures = failureCount.get();
                int total = testGroupUsers.get();
                double successRate = total > 0 ? (double) successes / total : 0;
                double failureRate = total > 0 ? (double) failures / total : 0;
                logger.info("Detailed Analytics Report:");
                logger.info(" - Total Test Users: " + total);
                logger.info(" - Total Successes: " + successes);
                logger.info(" - Total Failures: " + failures);
                logger.info(" - Success Rate: " + successRate);
                logger.info(" - Failure Rate: " + failureRate);
            } finally {
                lock.unlock();
            }
        }
    }
    public static class UserEngagementSimulator implements Runnable {
        private final int successes;
        private final int failures;

        public UserEngagementSimulator(int successes, int failures) {
            this.successes = successes;
            this.failures = failures;
        }

        @Override
        public void run() {
            lock.lock();
            try {
                totalUsers.incrementAndGet();
                testGroupUsers.incrementAndGet();
                successCount.addAndGet(successes);
                failureCount.addAndGet(failures);
                metricsAggregator.addSuccess(successes);
                metricsAggregator.addFailure(failures);

                logger.info("UserEngagementSimulator: Recorded " + successes + " successes and " + failures + " failures.");
                logger.info("Current Aggregates: Success=" + successCount.get() + ", Failures=" + failureCount.get());

                if ((double) failureCount.get() / testGroupUsers.get() > FAILURE_THRESHOLD) {
                    rollbackFeatureInternal();
                }
            } finally {
                lock.unlock();
            }
        }
    }
    public static void enableFeatureForTesting() {
        lock.lock();
        try {
            featureEnabled.set(true);
            logger.info("Feature is enabled for A/B testing.");
            notifyFeatureEnabled();
        } finally {
            lock.unlock();
        }
    }

    public static void rollbackFeatureInternal() {
        if (!featureEnabled.get()) {
            return; 
        }
        featureEnabled.set(false);
        logger.severe("Feature rollout failure detected! Rolling back feature.");
        notifyFeatureDisabled();
    }

    public static void rollbackFeature() {
        lock.lock();
        try {
            rollbackFeatureInternal();
        } finally {
            lock.unlock();
        }
    }

    public static void assignUsers(int usersForTest) {
        lock.lock();
        try {
            totalUsers.addAndGet(usersForTest);
            testGroupUsers.addAndGet(usersForTest);
            logger.info("Assigned " + usersForTest + " users to the test group.");
            logger.info("Total users: " + totalUsers.get() + ", Test group users: " + testGroupUsers.get());
        } finally {
            lock.unlock();
        }
    }
    public static void evaluateFeatureSuccess() {
        lock.lock();
        try {
            logger.info("Final Evaluation of Feature Rollout:");
            logger.info(" - Test Group Users: " + testGroupUsers.get());
            logger.info(" - Success Count: " + successCount.get());
            logger.info(" - Failure Count: " + failureCount.get());
            double failureRate = (double) failureCount.get() / testGroupUsers.get();
            logger.info(" - Failure Rate: " + failureRate);
            if (featureEnabled.get() && failureRate <= FAILURE_THRESHOLD) {
                logger.info("Feature rollout is considered successful.");
            } else {
                logger.info("Feature rollout failed and has been rolled back.");
            }
        } finally {
            lock.unlock();
        }
    }

    public static void sendMetricsToMonitoringSystem() {
        String metrics = metricsAggregator.getAggregatedMetrics();
        monitoringService.sendMetrics(metrics);
    }

    public static void registerObserver(FeatureRolloutObserver observer) {
        observers.add(observer);
    }
    private static void notifyFeatureEnabled() {
        for (FeatureRolloutObserver observer : observers) {
            observer.onFeatureEnabled();
        }
    }

    private static void notifyFeatureDisabled() {
        for (FeatureRolloutObserver observer : observers) {
            observer.onFeatureDisabled();
        }
    }
    public static void main(String[] args) {
        ConfigurationManager.loadConfiguration();

        registerObserver(new DefaultObserver("Observer-1"));
        registerObserver(new DefaultObserver("Observer-2"));

        if (!featureEnabled.get()) {
            enableFeatureForTesting();
        } else {
            logger.info("Feature already enabled based on configuration.");
        }

        assignUsers(100);

        ExecutorService executor = Executors.newFixedThreadPool(10);
        List<Runnable> engagementTasks = new ArrayList<>();

        engagementTasks.add(new UserEngagementSimulator(10, 3));
        engagementTasks.add(new UserEngagementSimulator(12, 5));
        engagementTasks.add(new UserEngagementSimulator(8, 2));
        engagementTasks.add(new UserEngagementSimulator(15, 7));
        engagementTasks.add(new UserEngagementSimulator(20, 8));
        engagementTasks.add(new UserEngagementSimulator(18, 6));
        engagementTasks.add(new UserEngagementSimulator(14, 4));
        engagementTasks.add(new UserEngagementSimulator(11, 5));
        engagementTasks.add(new UserEngagementSimulator(13, 3));
        engagementTasks.add(new UserEngagementSimulator(16, 9));

        for (Runnable task : engagementTasks) {
            executor.submit(task);
        }

        executor.shutdown();
        try {
            if (!executor.awaitTermination(5, TimeUnit.SECONDS)) {
                logger.warning("Some user engagement tasks did not finish in time.");
                executor.shutdownNow();
            }
        } catch (InterruptedException e) {
            logger.log(Level.SEVERE, "User engagement simulation interrupted.", e);
            executor.shutdownNow();
        }

        evaluateFeatureSuccess();
        AnalyticsEngine analyticsEngine = new AnalyticsEngine();
        analyticsEngine.computeDetailedAnalytics();

        sendMetricsToMonitoringSystem();
        logger.info("Reloading configuration to simulate dynamic changes...");
        ConfigurationManager.loadConfiguration();
        if (!featureEnabled.get()) {
            logger.info("After configuration reload, feature remains disabled.");
        } else {
            logger.info("After configuration reload, feature is still enabled.");
        }
        logger.info("Feature rollout simulation completed.");
    }
}
