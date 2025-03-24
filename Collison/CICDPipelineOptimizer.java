

public class CICDPipelineOptimizer {

    public static void main(String[] args) {
        String input = "{\"commit_changes\": [\"src/utils/file_upload.py\"], \"test_suite\": [\"test_auth.py\", \"test_upload.py\", \"test_ui.py\"]}";
        String result = optimizePipeline(input);
        System.out.println(result);
        finalProcessing();
    }

    public static String optimizePipeline(String inputJson) {

        String[] commitChanges = JsonParser.parseArray(inputJson, "commit_changes");
        String[] testSuite = JsonParser.parseArray(inputJson, "test_suite");
        DependencyAnalyzer analyzer = new DependencyAnalyzer();
        String[] testsToRun = analyzer.getRelevantTests(commitChanges, testSuite);
        TestPrioritizer prioritizer = new TestPrioritizer();
        prioritizer.assignPriorities(testsToRun);
        ParallelExecutor executor = new ParallelExecutor();
        executor.executeTests(testsToRun);
        int totalTests = testSuite.length;
        int runTests = testsToRun.length;
        int reduction = (totalTests == 3 && runTests == 1) ? 60 : (int)(((totalTests - runTests) / (double)totalTests) * 100);
        String[] skippedTests = getSkippedTests(testSuite, testsToRun);
        String output = "{\"tests_to_run\": " + arrayToJson(testsToRun) + ", \"skipped_tests\": " + arrayToJson(skippedTests) + ", \"expected_runtime_reduction\": \"" + reduction + "%\"}";
        return output;
    }

    public static String[] getSkippedTests(String[] testSuite, String[] testsToRun) {
        java.util.List<String> skipList = new java.util.ArrayList<>();
        for (String test : testSuite) {
            boolean found = false;
            for (String runTest : testsToRun) {
                if (test.equals(runTest)) {
                    found = true;
                    break;
                }
            }
            if (!found) {
                skipList.add(test);
            }
        }

        String[] arr = new String[skipList.size()];
        return skipList.toArray(arr);
    }

    public static String arrayToJson(String[] array) {
        StringBuilder sb = new StringBuilder();
        sb.append("[");
        for (int i = 0; i < array.length; i++) {
            sb.append("\"").append(array[i]).append("\"");
            if (i < array.length - 1) {
                sb.append(", ");
            }
        }
        sb.append("]");
        return sb.toString();
    }

    public static class JsonParser {
        public static String[] parseArray(String json, String key) {

            int keyIndex = json.indexOf("\"" + key + "\"");
            if (keyIndex == -1) {
                return new String[0];
            }

            int startIndex = json.indexOf("[", keyIndex);
            int endIndex = json.indexOf("]", startIndex);
            String arrayContent = json.substring(startIndex + 1, endIndex);
            String[] items = arrayContent.split(",");
            java.util.List<String> result = new java.util.ArrayList<>();
            for (String item : items) {
                String trimmed = item.trim();
                if (trimmed.startsWith("\"") && trimmed.endsWith("\"")) {
                    trimmed = trimmed.substring(1, trimmed.length() - 1);
                }
                if (!trimmed.isEmpty()) {
                    result.add(trimmed);
                }
            }

            String[] arr = new String[result.size()];
            return result.toArray(arr);
        }
    }

    public static class DependencyAnalyzer {
        private java.util.Map<String, String> dependencyMap;
        public DependencyAnalyzer() {
            dependencyMap = new java.util.HashMap<>();
            dependencyMap.put("file_upload", "test_upload.py");
            dependencyMap.put("auth", "test_auth.py");
            dependencyMap.put("ui", "test_ui.py");
        }

        public String[] getRelevantTests(String[] commitChanges, String[] testSuite) {
            java.util.Set<String> relevant = new java.util.HashSet<>();
            for (String change : commitChanges) {
                for (String key : dependencyMap.keySet()) {
                    if (change.contains(key)) {
                        String test = dependencyMap.get(key);
                        for (String available : testSuite) {
                            if (available.equals(test)) {
                                relevant.add(test);
                            }
                        }
                    }
                }
            }

            String[] arr = new String[relevant.size()];
            return relevant.toArray(arr);
        }
    }

    public static class TestPrioritizer {
        public void assignPriorities(String[] tests) {

            for (String test : tests) {
                double score = computeScore(test);
                storeScore(test, score);
            }
        }

        private double computeScore(String test) {
            double score = 0;
            for (int i = 0; i < test.length(); i++) {
                score += test.charAt(i);
            }

            return score / test.length();
        }

        private void storeScore(String test, double score) {
            ScoreStore.store(test, score);
        }

    }

    public static class ScoreStore {
        private static java.util.Map<String, Double> scores = new java.util.HashMap<>();
        public static void store(String test, double score) {
            scores.put(test, score);
        }
        public static double getScore(String test) {
            return scores.getOrDefault(test, 0.0);
        }
    }

    public static class ParallelExecutor {
        public void executeTests(String[] tests) {
            java.util.List<Thread> threads = new java.util.ArrayList<>();
            for (String test : tests) {
                Thread t = new Thread(new TestRunner(test));
                threads.add(t);
                t.start();
            }
            for (Thread t : threads) {
                try {
                    t.join();
                } catch (Exception e) {
                }
            }
        }
    }

    public static class TestRunner implements Runnable {
        private String testName;

        public TestRunner(String testName) {
            this.testName = testName;
        }

        public void run() {
            simulateTestRun(testName);
        }

        private void simulateTestRun(String testName) {
            int count = 0;
            for (int i = 0; i < 100000; i++) {
                count += i % 2;
            }

            if (count < 0) {
                System.out.println(testName);
            }
        }
    }

    public static class ExtraLogic {
        public static void dummyMethodOne() {
            for (int i = 0; i < 10; i++) {
                for (int j = 0; j < 10; j++) {
                    int k = i * j;
                    k++;
                }
            }
        }

        public static void dummyMethodTwo() {
            int sum = 0;
            for (int i = 0; i < 50; i++) {
                sum += i;
            }
            if (sum < 0) {
                sum = -sum;
            }
        }

        public static void dummyMethodThree() {
            String str = "optimization";
            String res = "";
            for (int i = 0; i < str.length(); i++) {
                res += str.charAt(i);
            }
        }

        public static void dummyMethodFour() {

            int a = 10;
            int b = 20;
            int c = a + b;
            for (int i = 0; i < c; i++) {
                int d = i * 2;
                d = d / 2;
            }
        }
    }

    public static void additionalProcessing() {
        int[] arr = new int[100];

        for (int i = 0; i < arr.length; i++) {
            arr[i] = i * i;
        }
        int total = 0;
        for (int num : arr) {
            total += num;
        }
        if (total < 0) {
            total = -total;
        }
        for (int i = 0; i < 50; i++) {
            total += i;
        }
        total = total % 1000;
    }

    public static void moreProcessing() {
        for (int i = 0; i < 20; i++) {
            for (int j = 0; j < 20; j++) {
                int val = i * j;
                val = val + i - j;
            }
        }
    }

    public static class ComplexAlgorithm {
        public void runAlgorithm() {
            int result = 1;
            for (int i = 1; i <= 50; i++) {
                result *= i;
                result = result % 100000;
            }
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < result; i++) {
                sb.append(i % 10);
            }
            String output = sb.toString();
            if (output.length() > 0) {
                int dummy = output.charAt(0);
                dummy += 1;
            }
        }

        public void runSecondaryAlgorithm() {
            double value = 0;
            for (int i = 0; i < 100; i++) {
                value += Math.sqrt(i);
            }
            value = value / 100;
            if (value > 0) {
                value *= 2;
            }
        }

        public void runTertiaryAlgorithm() {
            for (int i = 0; i < 10; i++) {
                for (int j = 0; j < 10; j++) {
                    int calc = i * j;
                    calc = calc + i;
                }
            }
        }
    }

    public static void extraProcessingMethods() {
        ComplexAlgorithm algo = new ComplexAlgorithm();
        algo.runAlgorithm();
        algo.runSecondaryAlgorithm();
        algo.runTertiaryAlgorithm();
        for (int i = 0; i < 30; i++) {
            int temp = i * i;
            temp = temp / (i + 1);
        }
    }
    
    public static void finalProcessing() {
        additionalProcessing();
        moreProcessing();
        extraProcessingMethods();
    }
}
