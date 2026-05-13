const db = require('../config/database');
const Flashcard = require('../models/Flashcard');

class FlashcardRepository {
/*   
    async create(flashcardData) {
        const { setId, term, definition, exampleSentence, imageUrl, audioUrl, difficulty } = flashcardData;
        const [result] = await db.execute(
            `INSERT INTO flashcards (set_id, term, definition, example_sentence, image_url, audio_url, difficulty) 
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [setId, term, definition, exampleSentence || null, imageUrl || null, audioUrl || null, difficulty || 'medium']
        );
        return result.insertId;
    }
*/
        async create(flashcardData) {
        const { setId, term, definition, example_sentence, image_url, audio_url, difficulty } = flashcardData;
        const [result] = await db.execute(
            `INSERT INTO flashcards 
            (set_id, term, definition, example_sentence, image_url, audio_url, difficulty)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
            setId,
            term,
            definition,
            example_sentence || null,
            image_url || null,
            audio_url || null,
            difficulty || 'medium'
            ]
        );
  return result.insertId;
}
    async findBySetId(setId) {
        const [rows] = await db.execute(
            'SELECT * FROM flashcards WHERE set_id = ? ORDER BY id',
            [setId]
        );
        return rows.map(row => new Flashcard(
            row.id, row.set_id, row.term, row.definition, 
            row.example_sentence, row.image_url, row.audio_url, 
            row.difficulty, row.created_at
        ));
    }

    async findById(id) {
        const [rows] = await db.execute('SELECT * FROM flashcards WHERE id = ?', [id]);
        return rows[0] || null;
    }
/*
    async update(id, flashcardData) {
        const { term, definition, exampleSentence, imageUrl, audioUrl, difficulty } = flashcardData;
        const [result] = await db.execute(
            `UPDATE flashcards 
             SET term = COALESCE(?, term), 
                 definition = COALESCE(?, definition),
                 example_sentence = COALESCE(?, example_sentence),
                 image_url = COALESCE(?, image_url),
                 audio_url = COALESCE(?, audio_url),
                 difficulty = COALESCE(?, difficulty)
             WHERE id = ?`,
            [term, definition, exampleSentence, imageUrl, audioUrl, difficulty, id]
        );
        return result.affectedRows > 0;
    }
*/
        async update(id, flashcardData) {
        const keys = Object.keys(flashcardData);
        if (keys.length === 0) return false;
        const setClause = keys.map(key => `${key} = ?`).join(', ');
        const values = keys.map(key => flashcardData[key]);
        values.push(id);
        const query = `UPDATE flashcards SET ${setClause} WHERE id = ?`;
        const [result] = await db.execute(query, values);
        return result.affectedRows > 0;
        }
    async delete(id) {
        const [result] = await db.execute('DELETE FROM flashcards WHERE id = ?', [id]);
        return result.affectedRows > 0;
    }

    async getRandomFlashcards(limit = 10) {
        const [rows] = await db.execute(
            'SELECT * FROM flashcards ORDER BY RAND() LIMIT ?',
            [limit]
        );
        return rows;
    }
            async getFlashcardById(req, res) {
        try {
            const { flashcardId } = req.params;
            const flashcard = await flashcardRepository.findById(flashcardId);
            if (!flashcard) return res.status(404).json({ success: false, message: 'Not found' });
            res.json({ success: true, data: flashcard });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
}
}

module.exports = new FlashcardRepository();