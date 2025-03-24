import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;


public class TaskPrioritizationSystemApp {

    public static class Task {
        private int id;
        private String description;
        private String type; 
        private int impact; 
        private int urgency; 
        private int effort;  
        private String[] dependencies; 
        private boolean stale; 
        private double priorityScore; 

        public Task(int id, String description, String type, int impact, int urgency, int effort, String[] dependencies, boolean stale) {
            this.id = id;
            this.description = description;
            this.type = type;
            this.impact = impact;
            this.urgency = urgency;
            this.effort = effort;
            this.dependencies = dependencies;
            this.stale = stale;
            this.priorityScore = 0.0;
        }

        public int getId() { 
            return id; 
        }
        public String getDescription() { 
            return description; 
        }
        public String getType() { 
            return type; 
        }
        public int getImpact() { 
            return impact; 
        }
        public int getUrgency() { 
            return urgency; 
        }
        public int getEffort() { 
            return effort; 
        }
        public String[] getDependencies() { 
            return dependencies; 
        }
        public boolean isStale() { 
            return stale; 
        }
        public double getPriorityScore() { 
            return priorityScore; 
        }

        public void setPriorityScore(double score) { 
            this.priorityScore = score; 
        }
        public void setStale(boolean stale) { 
            this.stale = stale; 
        }
    }

    public static class Developer {
        private String name;
        private int workload; 
        private List<Task> assignedTasks;

        public Developer(String name) {
            this.name = name;
            this.workload = 0;
            this.assignedTasks = new ArrayList<>();
        }

        public String getName() { return name; }
        public int getWorkload() { return workload; }
        public List<Task> getAssignedTasks() { return assignedTasks; }

        public void assignTask(Task task) {
            assignedTasks.add(task);
            workload += task.getEffort();
        }
    }

    public static class TaskPrioritizationSystem {
        private List<Task> tasks;
        private List<Developer> developers;

        public TaskPrioritizationSystem(List<Task> tasks, List<Developer> developers) {
            this.tasks = tasks;
            this.developers = developers;
        }

        public void processTasks() {
            System.out.println("=== Starting Task Prioritization Process ===\n");
            analyzeDeveloperLoad();
            computePriorityScores();
            sortTasksByPriority();
            assignTasks();
            detectStaleTickets();
            integrateWithWorkflowTools();
            System.out.println("=== Task Prioritization Process Completed ===\n");
        }

        private void analyzeDeveloperLoad() {
            System.out.println(">> Analyzing Developer Workloads...");
            for (Developer dev : developers) {
                System.out.println("Developer " + dev.getName() + " current workload: " + dev.getWorkload());
            }
            System.out.println(">> Workload analysis complete.\n");
        }

        private void computePriorityScores() {
            System.out.println(">> Computing Task Priority Scores...");
            for (Task task : tasks) {
                double typeMultiplier = getTypeMultiplier(task.getType());
                // Priority score formula: (impact * urgency * typeMultiplier) divided by (effort+1)
                double score = (task.getImpact() * task.getUrgency() * typeMultiplier) / (task.getEffort() + 1);
                task.setPriorityScore(score);
                System.out.println("Task ID: " + task.getId() + " -> Score: " + score);
            }
            System.out.println(">> Priority score computation complete.\n");
        }

        private double getTypeMultiplier(String type) {
            if ("feature".equalsIgnoreCase(type)) {
                return 1.5;
            } else if ("bug".equalsIgnoreCase(type)) {
                return 2.0;
            } else if ("techDebt".equalsIgnoreCase(type)) {
                return 1.2;
            } else {
                return 1.0;
            }
        }

        private void sortTasksByPriority() {
            System.out.println(">> Sorting Tasks by Priority...");
            Collections.sort(tasks, new Comparator<Task>() {
                @Override
                public int compare(Task t1, Task t2) {
                    return Double.compare(t2.getPriorityScore(), t1.getPriorityScore());
                }
            });
            System.out.println(">> Task sorting complete.\n");
        }

        private void assignTasks() {
            System.out.println(">> Assigning Tasks to Developers...");
            for (Task task : tasks) {
                Developer leastLoaded = getLeastLoadedDeveloper();
                if (leastLoaded != null) {
                    leastLoaded.assignTask(task);
                    System.out.println("Assigned Task ID " + task.getId() + " to Developer " + leastLoaded.getName());
                }
            }
            System.out.println(">> Task assignment complete.\n");
        }

        private Developer getLeastLoadedDeveloper() {
            Developer least = null;
            for (Developer dev : developers) {
                if (least == null || dev.getWorkload() < least.getWorkload()) {
                    least = dev;
                }
            }
            return least;
        }

        private void detectStaleTickets() {
            System.out.println(">> Detecting Stale or Abandoned Tickets...");
            for (Task task : tasks) {
                if (task.isStale()) {
                    System.out.println("Task ID " + task.getId() + " is marked as stale.");
                }
            }
            System.out.println(">> Stale ticket detection complete.\n");
        }

        private void integrateWithWorkflowTools() {
            System.out.println(">> Initiating Integration with Workflow Management Tools...");
            integrateWithJIRA();
            integrateWithTrello();
            integrateWithAsana();
            System.out.println(">> All integrations complete.\n");
        }

        private void integrateWithJIRA() {
            System.out.println(">>> Integrating with JIRA...");
            for (Task task : tasks) {
                System.out.println("Syncing Task ID " + task.getId() + " with JIRA.");
            }
            System.out.println(">>> JIRA integration complete.\n");
        }

        private void integrateWithTrello() {
            System.out.println(">>> Integrating with Trello...");
            for (Task task : tasks) {
                System.out.println("Syncing Task ID " + task.getId() + " with Trello.");
            }
            System.out.println(">>> Trello integration complete.\n");
        }

        private void integrateWithAsana() {
            System.out.println(">>> Integrating with Asana...");
            for (Task task : tasks) {
                System.out.println("Syncing Task ID " + task.getId() + " with Asana.");
            }
            System.out.println(">>> Asana integration complete.\n");
        }
    }

    public static void main(String[] args) {
        List<Task> tasks = new ArrayList<>();
        List<Developer> developers = new ArrayList<>();

        developers.add(new Developer("Alice"));
        developers.add(new Developer("Bob"));
        developers.add(new Developer("Charlie"));

        tasks.add(new Task(1, "Fix login bug", "bug", 9, 8, 5, new String[]{}, false));
        tasks.add(new Task(2, "Implement user dashboard", "feature", 7, 7, 8, new String[]{"1"}, false));
        tasks.add(new Task(3, "Refactor authentication module", "techDebt", 6, 5, 10, new String[]{}, false));
        tasks.add(new Task(4, "Update payment gateway integration", "feature", 8, 6, 7, new String[]{"2"}, false));
        tasks.add(new Task(5, "Resolve security vulnerabilities", "bug", 10, 9, 4, new String[]{}, false));
        tasks.add(new Task(6, "Clean up unused code", "techDebt", 5, 4, 6, new String[]{}, true));
        tasks.add(new Task(7, "Optimize database queries", "techDebt", 7, 7, 8, new String[]{}, false));
        tasks.add(new Task(8, "Design new landing page", "feature", 6, 8, 9, new String[]{}, false));
        tasks.add(new Task(9, "Fix responsiveness issues", "bug", 8, 8, 5, new String[]{}, false));
        tasks.add(new Task(10, "Integrate third-party analytics", "feature", 7, 6, 7, new String[]{"8"}, false));

        TaskPrioritizationSystem system = new TaskPrioritizationSystem(tasks, developers);
        system.processTasks();

        System.out.println("=== Final Developer Assignments ===");
        for (Developer dev : developers) {
            System.out.println("Developer: " + dev.getName() + " | Total Workload: " + dev.getWorkload());
            for (Task task : dev.getAssignedTasks()) {
                System.out.println("  - Task ID: " + task.getId() + ", Desc: " + task.getDescription() 
                                   + ", Priority Score: " + task.getPriorityScore());
            }
            System.out.println();
        }
    }
}
