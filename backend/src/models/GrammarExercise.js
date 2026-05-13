class GrammarExercise {
  constructor(id, topicId, question, options, correctAnswer, explanation, createdAt) {
    this.id = id;
    this.topic_id = topicId;
    this.question = question;
    this.options = options;
    this.correct_answer = correctAnswer;
    this.explanation = explanation;
    this.created_at = createdAt;
  }
}

module.exports = GrammarExercise;