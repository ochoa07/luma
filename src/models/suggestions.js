import { pool } from '../db.js';

export async function listSuggestionsByUser(userId) {
    const { rows } = await pool.query(
        `SELECT s.id, s.title, s.status,
            COALESCE(
                (
                    SELECT json_agg(
                        json_build_object(
                            'status', h.status,
                            'feedback', h.feedback,
                            'createdAt', h.created_at
                        )
                        ORDER BY h.created_at, h.id
                    )
                    FROM suggestion_status_history AS h
                    WHERE h.suggestion_id = s.id
                ),
                '[]'::json
            ) AS history
         FROM resource_suggestions AS s
         WHERE s.user_id = $1
         ORDER BY s.created_at DESC, s.id DESC`,
        [userId]
    );

    return rows;
}

export async function createSuggestion(
    userId,
    { title, message, topic, resourceType }
) {
    await pool.query(
        `WITH new_suggestion AS (
            INSERT INTO resource_suggestions
                (user_id, title, message, topic, resource_type)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING id, user_id, status
         )
         INSERT INTO suggestion_status_history
             (suggestion_id, changed_by, status)
         SELECT id, user_id, status FROM new_suggestion`,
        [userId, title, message, topic, resourceType]
    );
}

export async function findEditableSuggestion(suggestionId, userId) {
    const { rows } = await pool.query(
        `SELECT id, title, message, topic, resource_type, status
         FROM resource_suggestions
         WHERE id = $1
           AND user_id = $2
           AND status = 'needs_changes'`,
        [suggestionId, userId]
    );

    return rows[0] ?? null;
}

export async function resubmitSuggestion(
    suggestionId,
    userId,
    { title, message, topic, resourceType }
) {
    const { rowCount } = await pool.query(
        `WITH updated_suggestion AS (
            UPDATE resource_suggestions
            SET title = $3,
                message = $4,
                topic = $5,
                resource_type = $6,
                status = 'submitted'
            WHERE id = $1
              AND user_id = $2
              AND status = 'needs_changes'
            RETURNING id, user_id, status
         )
         INSERT INTO suggestion_status_history
             (suggestion_id, changed_by, status, feedback)
         SELECT id, user_id, status, 'Updated and resubmitted.'
         FROM updated_suggestion`,
        [suggestionId, userId, title, message, topic, resourceType]
    );

    return rowCount > 0;
}

export async function listSuggestionsForReview({
    status = '',
    topic = '',
    resourceType = '',
} = {}) {
    const { rows } = await pool.query(
        `SELECT id, title, message, topic, resource_type, status
         FROM resource_suggestions
         WHERE status IN ('submitted', 'under_review')
           AND ($1 = '' OR status = $1)
           AND ($2 = '' OR topic = $2)
           AND ($3 = '' OR resource_type = $3)
         ORDER BY created_at, id`,
        [status, topic, resourceType]
    );

    return rows;
}

export async function startSuggestionReview(suggestionId, reviewerId) {
    const { rowCount } = await pool.query(
        `WITH updated_suggestion AS (
            UPDATE resource_suggestions
            SET status = 'under_review'
            WHERE id = $1 AND status = 'submitted'
            RETURNING id, status
         )
         INSERT INTO suggestion_status_history
             (suggestion_id, changed_by, status)
         SELECT id, $2, status FROM updated_suggestion`,
        [suggestionId, reviewerId]
    );

    return rowCount > 0;
}

export async function recordSuggestionDecision(
    suggestionId,
    reviewerId,
    decision,
    feedback
) {
    const { rowCount } = await pool.query(
        `WITH updated_suggestion AS (
            UPDATE resource_suggestions
            SET status = $2
            WHERE id = $1 AND status = 'under_review'
            RETURNING id, status
         )
         INSERT INTO suggestion_status_history
             (suggestion_id, changed_by, status, feedback)
         SELECT id, $3, status, $4 FROM updated_suggestion`,
        [suggestionId, decision, reviewerId, feedback]
    );

    return rowCount > 0;
}

export async function listApprovedSuggestions() {
    const { rows } = await pool.query(
        `SELECT id, title, message, topic, resource_type
         FROM resource_suggestions
         WHERE status = 'approved'
         ORDER BY created_at, id`
    );

    return rows;
}

export async function publishSuggestion(suggestionId, adminId) {
    const { rowCount } = await pool.query(
        `WITH published_suggestion AS (
            UPDATE resource_suggestions
            SET status = 'published'
            WHERE id = $1 AND status = 'approved'
            RETURNING id, title, message, topic, resource_type
         ),
         new_resource AS (
            INSERT INTO resources
                (title, message, topic, resource_type, is_published)
            SELECT title, message, topic, resource_type, true
            FROM published_suggestion
            RETURNING id
         )
         INSERT INTO suggestion_status_history
             (suggestion_id, changed_by, status)
         SELECT suggestion.id, $2, 'published'
         FROM published_suggestion AS suggestion
         CROSS JOIN new_resource`,
        [suggestionId, adminId]
    );

    return rowCount > 0;
}

export async function deleteSuggestionByUser(suggestionId, userId) {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // Check ownership and lock the suggestion during deletion.
        const { rows } = await client.query(
            `SELECT id
             FROM resource_suggestions
             WHERE id = $1 AND user_id = $2
             FOR UPDATE`,
            [suggestionId, userId]
        );

        if (rows.length === 0) {
            await client.query('ROLLBACK');
            return false;
        }

        await client.query(
            `DELETE FROM suggestion_status_history
             WHERE suggestion_id = $1`,
            [suggestionId]
        );

        await client.query(
            `DELETE FROM resource_suggestions
             WHERE id = $1 AND user_id = $2`,
            [suggestionId, userId]
        );

        await client.query('COMMIT');
        return true;
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
}

export async function findSuggestionForReviewEdit(suggestionId) {
    const { rows } = await pool.query(
        `SELECT id, title, message
         FROM resource_suggestions
         WHERE id = $1 AND status = 'under_review'`,
        [suggestionId]
    );

    return rows[0] ?? null;
}

export async function editSuggestionDuringReview(
    suggestionId,
    reviewerId,
    { title, message, originalTitle, originalMessage }
) {
    const { rowCount } = await pool.query(
        `WITH updated_suggestion AS (
            UPDATE resource_suggestions
            SET title = $3,
                message = $4
            WHERE id = $1
              AND status = 'under_review'
              AND title = $5
              AND message = $6
            RETURNING id, status
         )
         INSERT INTO suggestion_status_history
             (suggestion_id, changed_by, status, feedback)
         SELECT id, $2, status,
             'Reviewer corrected the wording.'
             || E'\\nPrevious title: ' || $5
             || E'\\nUpdated title: ' || $3
             || E'\\nPrevious message: ' || $6
             || E'\\nUpdated message: ' || $4
         FROM updated_suggestion`,
        [
            suggestionId,
            reviewerId,
            title,
            message,
            originalTitle,
            originalMessage,
        ]
    );

    return rowCount > 0;
}

export async function findSuggestionDuplicates(userId, title) {
    const { rows } = await pool.query(
        `SELECT id, title, 'Published resource' AS match_type
         FROM resources
         WHERE is_published = true
           AND lower(regexp_replace(btrim(title), '\\s+', ' ', 'g'))
               = lower(regexp_replace(btrim($2::text), '\\s+', ' ', 'g'))

         UNION ALL

         SELECT id, title, 'Your suggestion' AS match_type
         FROM resource_suggestions
         WHERE user_id = $1
           AND lower(regexp_replace(btrim(title), '\\s+', ' ', 'g'))
               = lower(regexp_replace(btrim($2::text), '\\s+', ' ', 'g'))

         ORDER BY match_type, title, id
         LIMIT 10`,
        [userId, title]
    );

    return rows;
}

export async function countUnreadSuggestionUpdates(userId) {
    const { rows } = await pool.query(
        `SELECT COUNT(*)::integer AS count
         FROM resource_suggestions AS s
         WHERE s.user_id = $1
           AND EXISTS (
               SELECT 1
               FROM suggestion_status_history AS h
               WHERE h.suggestion_id = s.id
                 AND h.id > s.last_read_history_id
                 AND h.changed_by IS DISTINCT FROM s.user_id
                 AND (
                     h.feedback IS NOT NULL
                     OR h.status IN (
                         'needs_changes',
                         'approved',
                         'rejected',
                         'published'
                     )
                 )
           )`,
        [userId]
    );

    return rows[0].count;
}

export async function markSuggestionUpdatesRead(userId) {
    await pool.query(
        `UPDATE resource_suggestions AS s
         SET last_read_history_id = COALESCE(
             (
                 SELECT MAX(h.id)
                 FROM suggestion_status_history AS h
                 WHERE h.suggestion_id = s.id
             ),
             0
         )
         WHERE s.user_id = $1`,
        [userId]
    );
}
