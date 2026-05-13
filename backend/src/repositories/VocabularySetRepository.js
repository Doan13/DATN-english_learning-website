const db = require('../config/database');

class VocabularySetRepository {
    async create(setData) {
        const { userId, name, description, isPublic } = setData;
        const [result] = await db.execute(
            'INSERT INTO vocabulary_sets (user_id, name, description, is_public) VALUES (?, ?, ?, ?)',
            [userId, name, description, isPublic || false]
        );
        return result.insertId;
    }

    async findByUser(userId) {
        const [rows] = await db.execute(
            `SELECT vs.*, COUNT(f.id) as flashcard_count 
             FROM vocabulary_sets vs
             LEFT JOIN flashcards f ON vs.id = f.set_id
             WHERE vs.user_id = ?
             GROUP BY vs.id
             ORDER BY vs.created_at DESC`,
            [userId]
        );
        return rows;
    }

    async findPublic() {
        const [rows] = await db.execute(
            `SELECT vs.*, u.username, COUNT(f.id) as flashcard_count 
             FROM vocabulary_sets vs 
             JOIN users u ON vs.user_id = u.id 
             LEFT JOIN flashcards f ON vs.id = f.set_id
             WHERE vs.is_public = true 
             GROUP BY vs.id
             ORDER BY vs.created_at DESC`
        );
        return rows;
    }

    async findById(id) {
        const [rows] = await db.execute(
            'SELECT * FROM vocabulary_sets WHERE id = ?',
            [id]
        );
        return rows[0] || null;
    }

    async update(id, setData) {
        const { name, description, isPublic } = setData;
        const [result] = await db.execute(
            'UPDATE vocabulary_sets SET name = ?, description = ?, is_public = ? WHERE id = ?',
            [name, description, isPublic, id]
        );
        return result.affectedRows > 0;
    }

    async delete(id) {
        const [result] = await db.execute('DELETE FROM vocabulary_sets WHERE id = ?', [id]);
        return result.affectedRows > 0;
    }
}

module.exports = new VocabularySetRepository();