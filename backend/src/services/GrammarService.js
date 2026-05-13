const grammarRepository = require('../repositories/GrammarRepository');

class GrammarService {
  // Lấy tất cả chủ đề ngữ pháp (kèm theo tiến độ của user)
  async getAllTopics(userId, level = null) {
    const topics = await grammarRepository.getAllTopics(level);
    const userProgress = await grammarRepository.getUserProgress(userId);
    
    // Tạo map progress để tra cứu nhanh
    const progressMap = {};
    userProgress.forEach(p => {
      progressMap[p.topic_id] = {
        completed: p.completed,
        score: p.score,
        last_studied: p.last_studied
      };
    });
    
    // Gắn progress vào từng topic
    const topicsWithProgress = topics.map(topic => ({
      ...topic,
      example_sentences: JSON.parse(topic.example_sentences || '[]'),
      progress: progressMap[topic.id] || {
        completed: false,
        score: 0,
        last_studied: null
      }
    }));
    
    return topicsWithProgress;
  }

  // Lấy chi tiết một chủ đề + bài tập
  async getTopicDetail(userId, topicId) {
    const topic = await grammarRepository.getTopicById(topicId);
    if (!topic) {
      throw new Error('Topic not found');
    }
    
    const exercises = await grammarRepository.getExercisesByTopicId(topicId);
    const progress = await grammarRepository.getOrCreateProgress(userId, topicId);
    
    // Parse JSON fields
    const parsedExercises = exercises.map(ex => ({
      ...ex,
      options: JSON.parse(ex.options || '[]')
    }));
    
    return {
      ...topic,
      example_sentences: JSON.parse(topic.example_sentences || '[]'),
      exercises: parsedExercises,
      progress: {
        completed: progress.completed,
        score: progress.score,
        last_studied: progress.last_studied
      }
    };
  }

  // Nộp bài tập và cập nhật điểm
  async submitExercise(userId, topicId, answers) {
    const exercises = await grammarRepository.getExercisesByTopicId(topicId);
    
    let correctCount = 0;
    const results = [];
    
    for (const ex of exercises) {
      const userAnswer = answers[ex.id];
      const isCorrect = userAnswer === ex.correct_answer;
      if (isCorrect) correctCount++;
      
      results.push({
        exerciseId: ex.id,
        question: ex.question,
        userAnswer,
        correctAnswer: ex.correct_answer,
        isCorrect,
        explanation: ex.explanation
      });
    }
    
    const totalQuestions = exercises.length;
    const score = Math.round((correctCount / totalQuestions) * 100);
    const completed = score >= 80; // Coi như hoàn thành nếu đạt 80% trở lên
    
    await grammarRepository.updateProgress(userId, topicId, score, completed);
    
    return {
      score,
      totalQuestions,
      correctCount,
      completed,
      results
    };
  }

  // Lấy thống kê ngữ pháp của user
  async getStatistics(userId) {
    const allTopics = await grammarRepository.getAllTopics();
    const userProgress = await grammarRepository.getUserProgress(userId);
    
    const totalTopics = allTopics.length;
    const completedTopics = userProgress.filter(p => p.completed).length;
    const averageScore = userProgress.length > 0 
      ? Math.round(userProgress.reduce((sum, p) => sum + p.score, 0) / userProgress.length)
      : 0;
    
    // Thống kê theo cấp độ
    const byLevel = {
      beginner: { total: 0, completed: 0 },
      intermediate: { total: 0, completed: 0 },
      advanced: { total: 0, completed: 0 }
    };
    
    allTopics.forEach(topic => {
      byLevel[topic.level].total++;
      const progress = userProgress.find(p => p.topic_id === topic.id);
      if (progress && progress.completed) {
        byLevel[topic.level].completed++;
      }
    });
    
    return {
      totalTopics,
      completedTopics,
      averageScore,
      progress: `${Math.round((completedTopics / totalTopics) * 100)}%`,
      byLevel
    };
  }
}

module.exports = new GrammarService();