import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.locks.Condition;
import java.util.concurrent.locks.ReentrantLock;
import java.util.logging.ConsoleHandler;
import java.util.logging.Level;
import java.util.logging.Logger;

class Notice {
    private int id;
    private String content;
    private String postedBy;

    public Notice(int id, String content, String postedBy) {
        this.id = id;
        this.content = content;
        this.postedBy = postedBy;
    }

    public int getId() {
        return id;
    }

    public String getContent() {
        return content;
    }

    public String getPostedBy() {
        return postedBy;
    }

    public void setContent(String newContent) {
        this.content = newContent;
    }

    @Override
    public String toString() {
        return "[NoticeID: " + id + "] " + postedBy + ": " + content;
    }
}

class NoticeBoard {
    private final List<Notice> notices = new ArrayList<>();
    private final AtomicInteger noticeIdCounter = new AtomicInteger(0);
    private final ReentrantLock lock = new ReentrantLock();
    private final Condition operationDone = lock.newCondition();
    private final Logger logger = Logger.getLogger(NoticeBoard.class.getName());
    public NoticeBoard() {
        logger.setLevel(Level.INFO);
        ConsoleHandler handler = new ConsoleHandler();
        handler.setLevel(Level.INFO);
        logger.addHandler(handler);
        logger.setUseParentHandlers(false);
    }
    public void postNotice(String studentName, String noticeContent) {
        lock.lock();
        try {
            logger.info("[" + Thread.currentThread().getName() + "] Attempting to post notice...");
            int noticeId = noticeIdCounter.incrementAndGet();
            Notice notice = new Notice(noticeId, noticeContent, studentName);
            notices.add(notice);
            logger.info("[" + Thread.currentThread().getName() + "] " 
                        + studentName + " posted a notice: " + notice.toString() 
                        + ". Total notices: " + notices.size());
            operationDone.signalAll();
        } catch (Exception e) {
            logger.severe("[" + Thread.currentThread().getName() + "] Error posting notice: " + e.getMessage());
        } finally {
            lock.unlock();
        }
    }
    public void updateNotice(String studentName, int noticeId, String newNoticeContent) {
        lock.lock();
        try {
            logger.info("[" + Thread.currentThread().getName() + "] Attempting to update notice with ID: " + noticeId);
            boolean updated = false;
            for (Notice notice : notices) {
                if (notice.getId() == noticeId) {
                    notice.setContent(newNoticeContent);
                    updated = true;
                    logger.info("[" + Thread.currentThread().getName() + "] " 
                                + studentName + " updated notice ID " + noticeId + " to: " + newNoticeContent);
                    break;
                }
            }
            if (!updated) {
                logger.warning("[" + Thread.currentThread().getName() + "] Notice ID " + noticeId + " not found for update.");
            }
            operationDone.signalAll();
        } catch (Exception e) {
            logger.severe("[" + Thread.currentThread().getName() + "] Error updating notice: " + e.getMessage());
        } finally {
            lock.unlock();
        }
    }
    public void removeNotice(String studentName, int noticeId) {
        lock.lock();
        try {
            logger.info("[" + Thread.currentThread().getName() + "] Attempting to remove notice with ID: " + noticeId);
            boolean removed = false;
            for (int i = 0; i < notices.size(); i++) {
                if (notices.get(i).getId() == noticeId) {
                    Notice removedNotice = notices.remove(i);
                    removed = true;
                    logger.info("[" + Thread.currentThread().getName() + "] " 
                                + studentName + " removed notice: " + removedNotice.toString() 
                                + ". Total notices: " + notices.size());
                    break;
                }
            }
            if (!removed) {
                logger.warning("[" + Thread.currentThread().getName() + "] Notice ID " + noticeId + " not found for removal.");
            }
            operationDone.signalAll();
        } catch (Exception e) {
            logger.severe("[" + Thread.currentThread().getName() + "] Error removing notice: " + e.getMessage());
        } finally {
            lock.unlock();
        }
    }
    public int getNoticeCount() {
        lock.lock();
        try {
            return notices.size();
        } finally {
            lock.unlock();
        }
    }
    public void printAllNotices() {
        lock.lock();
        try {
            logger.info("[" + Thread.currentThread().getName() + "] Current Notices on Board:");
            for (Notice notice : notices) {
                System.out.println(notice.toString());
            }
        } finally {
            lock.unlock();
        }
    }
}

class PosterThread extends Thread {
    private final NoticeBoard noticeBoard;
    private final String studentName;
    private final String noticeContent;

    public PosterThread(NoticeBoard noticeBoard, String studentName, String noticeContent) {
        this.noticeBoard = noticeBoard;
        this.studentName = studentName;
        this.noticeContent = noticeContent;
    }

    @Override
    public void run() {
        noticeBoard.postNotice(studentName, noticeContent);
    }
}
class UpdaterThread extends Thread {
    private final NoticeBoard noticeBoard;
    private final String studentName;
    private final int noticeId;
    private final String newContent;

    public UpdaterThread(NoticeBoard noticeBoard, String studentName, int noticeId, String newContent) {
        this.noticeBoard = noticeBoard;
        this.studentName = studentName;
        this.noticeId = noticeId;
        this.newContent = newContent;
    }

    @Override
    public void run() {
        noticeBoard.updateNotice(studentName, noticeId, newContent);
    }
}
class RemoverThread extends Thread {
    private final NoticeBoard noticeBoard;
    private final String studentName;
    private final int noticeId;

    public RemoverThread(NoticeBoard noticeBoard, String studentName, int noticeId) {
        this.noticeBoard = noticeBoard;
        this.studentName = studentName;
        this.noticeId = noticeId;
    }

    @Override
    public void run() {
        noticeBoard.removeNotice(studentName, noticeId);
    }
}

public class College {
    public static void main(String[] args) {
        NoticeBoard noticeBoard = new NoticeBoard();

        List<Thread> threads = new ArrayList<>();

        PosterThread poster1 = new PosterThread(noticeBoard, "Alice", "Welcome to the new semester!");
        PosterThread poster2 = new PosterThread(noticeBoard, "Bob", "Don't forget to register for classes.");
        PosterThread poster3 = new PosterThread(noticeBoard, "Charlie", "Library hours extended this week.");
        PosterThread poster4 = new PosterThread(noticeBoard, "David", "Join the coding club meeting on Friday.");

        threads.add(poster1);
        threads.add(poster2);
        threads.add(poster3);
        threads.add(poster4);

        for (Thread t : threads) {
            t.start();
        }

        for (Thread t : threads) {
            try {
                t.join();
            } catch (InterruptedException e) {
                System.out.println("Poster thread interrupted: " + e.getMessage());
            }
        }

        threads.clear();
        UpdaterThread updater = new UpdaterThread(noticeBoard, "Eve", 2, "Updated: Please register for classes early!");
        RemoverThread remover = new RemoverThread(noticeBoard, "Frank", 3);

        threads.add(updater);
        threads.add(remover);

        for (Thread t : threads) {
            t.start();
        }
        for (Thread t : threads) {
            try {
                t.join();
            } catch (InterruptedException e) {
                System.out.println("Operation thread interrupted: " + e.getMessage());
            }
        }

        System.out.println("\n===== Final Notice Board =====");
        noticeBoard.printAllNotices();
        System.out.println("Total number of notices: " + noticeBoard.getNoticeCount());

        List<Thread> concurrentThreads = new ArrayList<>();
        for (int i = 0; i < 10; i++) {
            PosterThread pt = new PosterThread(noticeBoard, "Student-" + (i + 1),
                    "Concurrent notice " + (i + 1) + " posted.");
            concurrentThreads.add(pt);
        }

        for (Thread t : concurrentThreads) {
            t.start();
        }
        for (Thread t : concurrentThreads) {
            try {
                t.join();
            } catch (InterruptedException e) {
                System.out.println("Concurrent thread interrupted: " + e.getMessage());
            }
        }
        System.out.println("\n===== Notice Board After Concurrent Operations =====");
        noticeBoard.printAllNotices();
        System.out.println("Final total notices: " + noticeBoard.getNoticeCount());
    }
}
