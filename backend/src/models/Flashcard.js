class Flashcard {
  constructor(id, setId, term, definition, exampleSentence, imageUrl, audioUrl, difficulty, createdAt) {
    this.id = id;
    this.set_id = setId;
    this.term = term;
    this.definition = definition;
    this.example_sentence = exampleSentence;
    this.image_url = imageUrl;      // ← phải có
    this.audio_url = audioUrl;      // ← phải có
    this.difficulty = difficulty;
    this.created_at = createdAt;
  }
}

module.exports = Flashcard;