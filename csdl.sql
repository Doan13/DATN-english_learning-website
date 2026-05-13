-- ============================================
-- XÓA DATABASE CŨ (NẾU CÓ)
-- ============================================


-- ============================================
-- TẠO DATABASE MỚI
-- ============================================
CREATE DATABASE `english_learning` 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

-- ============================================
-- SỬ DỤNG DATABASE
-- ============================================
USE `english_learning`;


-- ============================================
-- 1. BẢNG users (NGƯỜI DÙNG)
-- ============================================
CREATE TABLE `users` (
    `id` INT NOT NULL AUTO_INCREMENT,
    `username` VARCHAR(50) NOT NULL,
    `email` VARCHAR(100) NOT NULL,
    `password_hash` VARCHAR(255) NOT NULL,
    `role` ENUM('user', 'admin') NOT NULL DEFAULT 'user',
    `avatar_url` VARCHAR(500) DEFAULT NULL,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE INDEX `username_UNIQUE` (`username` ASC),
    UNIQUE INDEX `email_UNIQUE` (`email` ASC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 2. BẢNG user_settings (CÀI ĐẶT NGƯỜI DÙNG)
-- ============================================
CREATE TABLE `user_settings` (
    `user_id` INT NOT NULL,
    `theme` ENUM('light', 'dark') NOT NULL DEFAULT 'light',
    `language` VARCHAR(10) NOT NULL DEFAULT 'vi',
    `notification_email` TINYINT(1) NOT NULL DEFAULT 1,
    `notification_push` TINYINT(1) NOT NULL DEFAULT 1,
    `daily_reminder_time` TIME NOT NULL DEFAULT '19:00:00',
    `study_streak` INT NOT NULL DEFAULT 0,
    `last_active_date` DATE DEFAULT NULL,
    PRIMARY KEY (`user_id`),
    CONSTRAINT `fk_user_settings_user` FOREIGN KEY (`user_id`) 
        REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 3. BẢNG vocabulary_sets (BỘ TỪ VỰNG)
-- ============================================
CREATE TABLE `vocabulary_sets` (
    `id` INT NOT NULL AUTO_INCREMENT,
    `user_id` INT NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `description` TEXT DEFAULT NULL,
    `is_public` TINYINT(1) NOT NULL DEFAULT 0,
    `image_cover` VARCHAR(500) DEFAULT NULL,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    INDEX `idx_vocabulary_sets_user` (`user_id` ASC),
    INDEX `idx_vocabulary_sets_public` (`is_public` ASC),
    CONSTRAINT `fk_vocabulary_sets_user` FOREIGN KEY (`user_id`) 
        REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 4. BẢNG flashcards (THẺ HỌC)
-- ============================================
CREATE TABLE `flashcards` (
    `id` INT NOT NULL AUTO_INCREMENT,
    `set_id` INT NOT NULL,
    `term` VARCHAR(255) NOT NULL,
    `definition` TEXT NOT NULL,
    `example_sentence` TEXT DEFAULT NULL,
    `image_url` VARCHAR(500) DEFAULT NULL,
    `audio_url` VARCHAR(500) DEFAULT NULL,
    `difficulty` ENUM('easy', 'medium', 'hard') NOT NULL DEFAULT 'medium',
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    INDEX `idx_flashcards_set` (`set_id` ASC),
    CONSTRAINT `fk_flashcards_set` FOREIGN KEY (`set_id`) 
        REFERENCES `vocabulary_sets` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 5. BẢNG user_flashcard_progress (TIẾN ĐỘ HỌC FLASHCARD)
-- ============================================
CREATE TABLE `user_flashcard_progress` (
    `id` INT NOT NULL AUTO_INCREMENT,
    `user_id` INT NOT NULL,
    `flashcard_id` INT NOT NULL,
    `ease_factor` DECIMAL(3,2) NOT NULL DEFAULT 2.50,
    `interval_days` INT NOT NULL DEFAULT 1,
    `repetitions` INT NOT NULL DEFAULT 0,
    `next_review_date` DATE DEFAULT NULL,
    `last_reviewed` DATE DEFAULT NULL,
    `correct_count` INT NOT NULL DEFAULT 0,
    `wrong_count` INT NOT NULL DEFAULT 0,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE INDEX `unique_user_flashcard` (`user_id` ASC, `flashcard_id` ASC),
    INDEX `idx_review_date` (`next_review_date` ASC),
    CONSTRAINT `fk_progress_user` FOREIGN KEY (`user_id`) 
        REFERENCES `users` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_progress_flashcard` FOREIGN KEY (`flashcard_id`) 
        REFERENCES `flashcards` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 6. BẢNG quizzes (BÀI KIỂM TRA)
-- ============================================
CREATE TABLE `quizzes` (
    `id` INT NOT NULL AUTO_INCREMENT,
    `set_id` INT NOT NULL,
    `title` VARCHAR(100) NOT NULL,
    `time_limit` INT NOT NULL DEFAULT 300,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    INDEX `idx_quiz_set` (`set_id` ASC),
    CONSTRAINT `fk_quiz_set` FOREIGN KEY (`set_id`) 
        REFERENCES `vocabulary_sets` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 7. BẢNG quiz_questions (CÂU HỎI QUIZ)
-- ============================================
CREATE TABLE `quiz_questions` (
    `id` INT NOT NULL AUTO_INCREMENT,
    `quiz_id` INT NOT NULL,
    `flashcard_id` INT DEFAULT NULL,
    `question_text` TEXT NOT NULL,
    `correct_answer` VARCHAR(255) NOT NULL,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    INDEX `idx_question_quiz` (`quiz_id` ASC),
    CONSTRAINT `fk_question_quiz` FOREIGN KEY (`quiz_id`) 
        REFERENCES `quizzes` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_question_flashcard` FOREIGN KEY (`flashcard_id`) 
        REFERENCES `flashcards` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 8. BẢNG quiz_options (LỰA CHỌN CÂU HỎI)
-- ============================================
CREATE TABLE `quiz_options` (
    `id` INT NOT NULL AUTO_INCREMENT,
    `question_id` INT NOT NULL,
    `option_text` VARCHAR(255) NOT NULL,
    `is_correct` TINYINT(1) NOT NULL DEFAULT 0,
    PRIMARY KEY (`id`),
    INDEX `idx_option_question` (`question_id` ASC),
    CONSTRAINT `fk_option_question` FOREIGN KEY (`question_id`) 
        REFERENCES `quiz_questions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 9. BẢNG user_quiz_results (KẾT QUẢ QUIZ)
-- ============================================
CREATE TABLE `user_quiz_results` (
    `id` INT NOT NULL AUTO_INCREMENT,
    `user_id` INT NOT NULL,
    `quiz_id` INT NOT NULL,
    `score` INT NOT NULL,
    `total_questions` INT NOT NULL,
    `time_spent` INT DEFAULT NULL,
    `completed_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    INDEX `idx_result_user` (`user_id` ASC),
    INDEX `idx_result_quiz` (`quiz_id` ASC),
    CONSTRAINT `fk_result_user` FOREIGN KEY (`user_id`) 
        REFERENCES `users` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_result_quiz` FOREIGN KEY (`quiz_id`) 
        REFERENCES `quizzes` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 10. BẢNG grammar_topics (CHỦ ĐỀ NGỮ PHÁP)
-- ============================================
CREATE TABLE `grammar_topics` (
    `id` INT NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(200) NOT NULL,
    `level` ENUM('beginner', 'intermediate', 'advanced') NOT NULL DEFAULT 'beginner',
    `description` TEXT,
    `content_html` LONGTEXT NOT NULL,
    `featured_image` VARCHAR(500) DEFAULT NULL,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    INDEX `idx_level` (`level`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 11. BẢNG grammar_exercises (BÀI TẬP NGỮ PHÁP)
-- ============================================
CREATE TABLE `grammar_exercises` (
    `id` INT NOT NULL AUTO_INCREMENT,
    `topic_id` INT NOT NULL,
    `question` TEXT NOT NULL,
    `options` JSON NOT NULL,
    `correct_answer` VARCHAR(255) NOT NULL,
    `explanation` TEXT,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    INDEX `idx_topic_id` (`topic_id` ASC),
    CONSTRAINT `fk_grammar_exercises_topic` FOREIGN KEY (`topic_id`) 
        REFERENCES `grammar_topics` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- bảng grammar_exercises
CREATE TABLE grammar_exercises (
    id INT PRIMARY KEY AUTO_INCREMENT,
    topic_id INT NOT NULL,
    question TEXT NOT NULL,
    options JSON,
    correct_answer VARCHAR(255) NOT NULL,
    explanation TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (topic_id) REFERENCES grammar_topics(id) ON DELETE CASCADE
);
-- kiểm tra xem bài tập có được liên kết bài tập không
SELECT gt.id, gt.title, COUNT(ge.id) as exercise_count
FROM grammar_topics gt
LEFT JOIN grammar_exercises ge ON gt.id = ge.topic_id
GROUP BY gt.id;

-- Thêm bài tập cho topic id = 1
INSERT INTO grammar_exercises (topic_id, question, options, correct_answer, explanation) VALUES
(1, 'She ___ to school every day.', '["go", "goes", "going", "went"]', 'goes', 'Với chủ ngữ số ít, động từ thêm "es"'),
(1, 'They ___ football on Sundays.', '["play", "plays", "playing", "played"]', 'play', 'Với chủ ngữ số nhiều, động từ giữ nguyên'),
(1, 'The Earth ___ around the Sun.', '["go", "goes", "going", "went"]', 'goes', 'Sự thật hiển nhiên dùng thì hiện tại đơn');
-- ============================================
-- 12. BẢNG user_grammar_progress (TIẾN ĐỘ HỌC NGỮ PHÁP)
-- ============================================
CREATE TABLE `user_grammar_progress` (
    `id` INT NOT NULL AUTO_INCREMENT,
    `user_id` INT NOT NULL,
    `topic_id` INT NOT NULL,
    `completed` TINYINT(1) NOT NULL DEFAULT 0,
    `score` INT NOT NULL DEFAULT 0,
    `last_studied` DATE DEFAULT NULL,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE INDEX `unique_user_topic` (`user_id` ASC, `topic_id` ASC),
    CONSTRAINT `fk_grammar_progress_user` FOREIGN KEY (`user_id`) 
        REFERENCES `users` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_grammar_progress_topic` FOREIGN KEY (`topic_id`) 
        REFERENCES `grammar_topics` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 13. BẢNG leaderboard (BẢNG XẾP HẠNG)
-- ============================================
CREATE TABLE `leaderboard` (
    `user_id` INT NOT NULL,
    `total_points` INT NOT NULL DEFAULT 0,
    `weekly_points` INT NOT NULL DEFAULT 0,
    `monthly_points` INT NOT NULL DEFAULT 0,
    `games_played` INT NOT NULL DEFAULT 0,
    `quizzes_completed` INT NOT NULL DEFAULT 0,
    `flashcards_learned` INT NOT NULL DEFAULT 0,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`user_id`),
    CONSTRAINT `fk_leaderboard_user` FOREIGN KEY (`user_id`) 
        REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 14. BẢNG achievements (THÀNH TÍCH)
-- ============================================
CREATE TABLE `achievements` (
    `id` INT NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(100) NOT NULL,
    `description` TEXT,
    `badge_icon` VARCHAR(100) DEFAULT NULL,
    `points_reward` INT NOT NULL DEFAULT 100,
    `required_count` INT NOT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 15. BẢNG user_achievements (THÀNH TÍCH CỦA NGƯỜI DÙNG)
-- ============================================
CREATE TABLE `user_achievements` (
    `user_id` INT NOT NULL,
    `achievement_id` INT NOT NULL,
    `earned_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`user_id`, `achievement_id`),
    CONSTRAINT `fk_ua_user` FOREIGN KEY (`user_id`) 
        REFERENCES `users` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_ua_achievement` FOREIGN KEY (`achievement_id`) 
        REFERENCES `achievements` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 16. BẢNG admin_logs (NHẬT KÝ ADMIN)
-- ============================================
CREATE TABLE `admin_logs` (
    `id` INT NOT NULL AUTO_INCREMENT,
    `admin_id` INT NOT NULL,
    `action` VARCHAR(100) NOT NULL,
    `target_type` VARCHAR(50) DEFAULT NULL,
    `target_id` INT DEFAULT NULL,
    `details` TEXT,
    `ip_address` VARCHAR(45) DEFAULT NULL,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    INDEX `idx_admin_id` (`admin_id`),
    CONSTRAINT `fk_admin_logs_user` FOREIGN KEY (`admin_id`) 
        REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- ============================================
-- CHÈN DỮ LIỆU MẪU (SAMPLE DATA)
-- ============================================
-- ============================================

-- ============================================
-- 1. THÊM THÀNH TÍCH
-- ============================================
INSERT INTO `achievements` (`id`, `name`, `description`, `badge_icon`, `points_reward`, `required_count`) VALUES
(1, 'Người mới bắt đầu', 'Hoàn thành bài học đầu tiên', '🌟', 100, 1),
(2, 'Chăm chỉ', 'Học 7 ngày liên tiếp', '🔥', 200, 7),
(3, 'Bậc thầy từ vựng', 'Tạo 100 flashcards', '📚', 500, 100),
(4, 'Vua quiz', 'Đạt điểm tuyệt đối 10/10', '👑', 300, 1),
(5, 'Nhà vô địch', 'Đạt top 1 bảng xếp hạng', '🏆', 1000, 1),
(6, 'Máy học', 'Ôn tập 1000 thẻ', '🤖', 500, 1000),
(7, 'Sưu tập', 'Tạo 10 bộ từ vựng', '📚', 300, 10);

-- ============================================
-- 2. THÊM NGƯỜI DÙNG MẪU (password: 123456 đã hash)
-- ============================================
INSERT INTO `users` (`id`, `username`, `email`, `password_hash`, `role`, `avatar_url`) VALUES
(1, 'john_doe', 'john@example.com', '$2a$10$rQYKZqQ5KZqQ5KZqQ5KZqu', 'admin', NULL),
(2, 'jane_smith', 'jane@example.com', '$2a$10$rQYKZqQ5KZqQ5KZqQ5KZqu', 'user', NULL),
(3, 'alex_wong', 'alex@example.com', '$2a$10$rQYKZqQ5KZqQ5KZqQ5KZqu', 'user', NULL);

-- ============================================
-- 3. THÊM CÀI ĐẶT CHO NGƯỜI DÙNG
-- ============================================
INSERT INTO `user_settings` (`user_id`, `theme`, `language`, `study_streak`) VALUES
(1, 'light', 'vi', 5),
(2, 'dark', 'en', 3),
(3, 'light', 'vi', 0);

-- ============================================
-- 4. THÊM BỘ TỪ VỰNG MẪU
-- ============================================
INSERT INTO `vocabulary_sets` (`id`, `user_id`, `name`, `description`, `is_public`) VALUES
(1, 1, 'Basic English 101', 'Những từ vựng cơ bản cho người mới bắt đầu', 1),
(2, 1, 'Business English', 'Từ vựng chuyên ngành kinh doanh', 1),
(3, 2, 'Travel English', 'Từ vựng cần thiết khi đi du lịch', 1),
(4, 1, 'IELTS Vocabulary', 'Từ vựng nâng cao cho IELTS', 0);

-- ============================================
-- 5. THÊM FLASHCARDS MẪU
-- ============================================
INSERT INTO `flashcards` (`id`, `set_id`, `term`, `definition`, `example_sentence`, `difficulty`) VALUES
(1, 1, 'Apple', 'A round fruit with red or green skin', 'I eat an apple every day.', 'easy'),
(2, 1, 'Beautiful', 'Having qualities of beauty', 'The sunset at the beach is beautiful.', 'easy'),
(3, 1, 'Computer', 'An electronic device for storing and processing data', 'I use my computer to study English.', 'medium'),
(4, 2, 'Meeting', 'An assembly of people for a particular purpose', 'We have a meeting at 10 AM tomorrow.', 'medium'),
(5, 2, 'Contract', 'A written or spoken agreement', 'Please sign the contract before Friday.', 'hard'),
(6, 2, 'Negotiation', 'Discussion aimed at reaching an agreement', 'The negotiation lasted for three hours.', 'hard'),
(7, 3, 'Airport', 'A place where aircraft take off and land', 'We arrived at the airport two hours early.', 'easy'),
(8, 3, 'Hotel', 'An establishment providing accommodation', 'We booked a hotel near the beach.', 'medium'),
(9, 4, 'Ambivalent', 'Having mixed feelings about something', 'I am ambivalent about moving to a new city.', 'hard'),
(10, 4, 'Ephemeral', 'Lasting for a very short time', 'Fame is often ephemeral.', 'hard');

-- ============================================
-- 6. THÊM TIẾN ĐỘ HỌC MẪU
-- ============================================
INSERT INTO `user_flashcard_progress` (`user_id`, `flashcard_id`, `ease_factor`, `interval_days`, `repetitions`, `next_review_date`, `last_reviewed`) VALUES
(1, 1, 2.50, 1, 0, CURDATE(), NULL),
(1, 2, 2.50, 1, 0, CURDATE(), NULL),
(1, 3, 2.50, 2, 1, DATE_ADD(CURDATE(), INTERVAL 2 DAY), CURDATE()),
(2, 7, 2.50, 1, 0, CURDATE(), NULL),
(2, 8, 2.50, 1, 0, CURDATE(), NULL);

-- ============================================
-- 7. THÊM BẢNG XẾP HẠNG MẪU
-- ============================================
INSERT INTO `leaderboard` (`user_id`, `total_points`, `weekly_points`, `monthly_points`, `games_played`, `quizzes_completed`, `flashcards_learned`) VALUES
(1, 1250, 450, 1250, 5, 8, 45),
(2, 890, 320, 890, 3, 5, 30),
(3, 500, 180, 500, 2, 3, 20);

-- ============================================
-- 8. THÊM CHỦ ĐỀ NGỮ PHÁP MẪU
-- ============================================
INSERT INTO `grammar_topics` (`id`, `title`, `level`, `description`, `content_html`) VALUES
(1, 'Present Simple', 'beginner', 'Thì hiện tại đơn dùng để diễn tả thói quen, sự thật hiển nhiên.',
 '<h1>Present Simple - Thì hiện tại đơn</h1>
<p><strong>Cấu trúc:</strong> S + V(s/es) + O</p>
<p><strong>Ví dụ:</strong></p>
<ul><li>I eat breakfast at 7 AM every day.</li><li>She works at a hospital.</li></ul>
<div class="note-box"><p>💡 Thêm "es" với các động từ kết thúc bằng o, s, sh, ch, x, z</p></div>'),

(2, 'Present Continuous', 'beginner', 'Thì hiện tại tiếp diễn dùng để diễn tả hành động đang xảy ra.',
 '<h1>Present Continuous - Thì hiện tại tiếp diễn</h1>
<p><strong>Cấu trúc:</strong> S + am/is/are + V-ing + O</p>
<p><strong>Ví dụ:</strong></p>
<ul><li>I am studying English now.</li><li>She is cooking dinner.</li></ul>'),

(3, 'Past Simple', 'intermediate', 'Thì quá khứ đơn dùng để diễn tả hành động đã xảy ra và kết thúc trong quá khứ.',
 '<h1>Past Simple - Thì quá khứ đơn</h1>
<p><strong>Cấu trúc:</strong> S + V-ed (hoặc V2) + O</p>
<p><strong>Ví dụ:</strong></p>
<ul><li>I visited my grandmother yesterday.</li><li>She bought a new car.</li></ul>');

-- ============================================
-- 9. THÊM BÀI TẬP NGỮ PHÁP MẪU
-- ============================================
INSERT INTO `grammar_exercises` (`topic_id`, `question`, `options`, `correct_answer`, `explanation`) VALUES
(1, 'She ___ to school every day.', '["go", "goes", "going", "went"]', 'goes', 'Với chủ ngữ số ít (She/He/It), động từ thêm "es"'),
(1, 'They ___ football on Sundays.', '["play", "plays", "playing", "played"]', 'play', 'Với chủ ngữ số nhiều (They/We/I), động từ giữ nguyên'),
(2, 'She ___ (read) a book right now.', '["read", "reads", "is reading", "reading"]', 'is reading', 'Hành động đang xảy ra ngay tại thời điểm nói');

-- ============================================
-- 10. KIỂM TRA KẾT QUẢ
-- ============================================
SELECT '✅ Database created successfully!' AS Status;
SELECT COUNT(*) AS total_users FROM `users`;
SELECT COUNT(*) AS total_flashcards FROM `flashcards`;
SELECT COUNT(*) AS total_sets FROM `vocabulary_sets`;
SELECT COUNT(*) AS total_grammar_topics FROM `grammar_topics`;