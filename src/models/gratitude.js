import { pool } from '../db.js';

export function listEntries(
    userId,
    { search = '', startDate = '', endDate = '' } = {}
) {
    return pool.query(
        `SELECT id, entry_text, created_at
         FROM gratitude_entries
         WHERE user_id = $1
           AND (
               $2 = ''
               OR strpos(lower(entry_text), lower($2)) > 0
           )
           AND (
               $3::date IS NULL
               OR created_at >= (
                   $3::date::timestamp
                   AT TIME ZONE 'America/Denver'
               )
           )
           AND (
               $4::date IS NULL
               OR created_at < (
                   ($4::date + 1)::timestamp
                   AT TIME ZONE 'America/Denver'
               )
           )
         ORDER BY created_at DESC, id DESC`,
        [
            userId,
            search,
            startDate || null,
            endDate || null,
        ]
    );
}

export function insertEntry(userId, entry) {
    return pool.query(
        `INSERT INTO gratitude_entries (user_id, entry_text)
         VALUES ($1, $2)`,
        [userId, entry]
    );
}

export function updateEntry(id, userId, entry) {
    return pool.query(
        `UPDATE gratitude_entries
         SET entry_text = $1
         WHERE id = $2 AND user_id = $3`,
        [entry, id, userId]
    );
}

export function removeEntry(id, userId) {
    return pool.query(
        `DELETE FROM gratitude_entries
         WHERE id = $1 AND user_id = $2`,
        [id, userId]
    );
}