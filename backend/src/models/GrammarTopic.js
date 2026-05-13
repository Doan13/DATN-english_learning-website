class GrammarTopic {
  constructor(id, title, level, description, structure, exampleSentences, createdAt, updatedAt) {
    this.id = id;
    this.title = title;
    this.level = level;
    this.description = description;
    this.structure = structure;
    this.example_sentences = exampleSentences;
    this.created_at = createdAt;
    this.updated_at = updatedAt;
  }
}

module.exports = GrammarTopic;