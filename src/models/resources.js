import { pool } from '../db.js';

export async function findComfortResource(
    topic,
    resourceType,
    excludeId = null
) {
    const { rows } = await pool.query(
        `SELECT id, title, message, resource_type, topic,
                author, source, source_url
         FROM resources
         WHERE is_published = true
           AND topic = $1
           AND ($2 = 'Anything' OR resource_type = $2)
         ORDER BY
            CASE WHEN id = $3::integer THEN 1 ELSE 0 END,
            RANDOM()
         LIMIT 1`,
        [topic, resourceType, excludeId]
    );

    return rows[0] ?? null;
}

export async function saveResource(userId, resourceId) {
    await pool.query(
        `INSERT INTO saved_resources (user_id, resource_id)
         SELECT $1, id
         FROM resources
         WHERE id = $2 AND is_published = true
         ON CONFLICT (user_id, resource_id) DO NOTHING`,
        [userId, resourceId]
    );
}

export async function listSavedResources(
    userId,
    { search = '', resourceType = '' } = {}
) {
    const { rows } = await pool.query(
        `SELECT
            r.id,
            r.title,
            r.message,
            r.resource_type,
            r.author,
            r.source,
            r.source_url
         FROM saved_resources AS s
         JOIN resources AS r ON r.id = s.resource_id
         WHERE s.user_id = $1
           AND r.is_published = true
           AND (
               $2 = ''
               OR strpos(lower(r.title), lower($2)) > 0
               OR strpos(lower(r.message), lower($2)) > 0
           )
           AND ($3 = '' OR r.resource_type = $3)
         ORDER BY s.saved_at DESC, s.resource_id DESC`,
        [userId, search, resourceType]
    );

    return rows;
}

export async function unsaveResource(userId, resourceId) {
    await pool.query(
        `DELETE FROM saved_resources
         WHERE user_id = $1 AND resource_id = $2`,
        [userId, resourceId]
    );
}

export async function listAllResources() {
    const { rows } = await pool.query(
        `SELECT id, title, message, topic, resource_type, is_published,
                author, source, source_url
         FROM resources
         ORDER BY id DESC`
    );

    return rows;
}

export async function findResourceById(id) {
    const { rows } = await pool.query(
        `SELECT id, title, message, topic, resource_type, is_published,
                author, source, source_url
         FROM resources
         WHERE id = $1`,
        [id]
    );

    return rows[0] ?? null;
}

export async function createResource({
    title,
    message,
    topic,
    resourceType,
    isPublished,
    author = null,
    source = null,
    sourceUrl = null,
}) {
    const { rows } = await pool.query(
        `INSERT INTO resources
            (title, message, topic, resource_type, is_published,
             author, source, source_url)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING id`,
        [
            title,
            message,
            topic,
            resourceType,
            isPublished,
            author,
            source,
            sourceUrl,
        ]
    );

    return rows[0];
}

export async function updateResource(id, {
    title,
    message,
    topic,
    resourceType,
    isPublished,
    author = null,
    source = null,
    sourceUrl = null,
}) {
    const { rowCount } = await pool.query(
        `UPDATE resources
         SET title = $1,
             message = $2,
             topic = $3,
             resource_type = $4,
             is_published = $5,
             author = $6,
             source = $7,
             source_url = $8
         WHERE id = $9`,
        [
            title,
            message,
            topic,
            resourceType,
            isPublished,
            author,
            source,
            sourceUrl,
            id,
        ]
    );

    return rowCount > 0;
}

export async function deleteResource(id) {
    const { rowCount } = await pool.query(
        'DELETE FROM resources WHERE id = $1',
        [id]
    );

    return rowCount > 0;
}

export async function listPublishedResources(
    userId,
    { search = '', topic = '', resourceType = '' } = {}
) {
    const { rows } = await pool.query(
        `SELECT
            r.id,
            r.title,
            r.message,
            r.topic,
            r.resource_type,
            r.author,
            r.source,
            r.source_url,
            EXISTS (
                SELECT 1
                FROM saved_resources AS s
                WHERE s.resource_id = r.id
                  AND s.user_id = $1
            ) AS is_saved
         FROM resources AS r
         WHERE r.is_published = true
           AND (
               $2 = ''
               OR strpos(lower(r.title), lower($2)) > 0
               OR strpos(lower(r.message), lower($2)) > 0
           )
           AND ($3 = '' OR r.topic = $3)
           AND ($4 = '' OR r.resource_type = $4)
         ORDER BY r.id DESC`,
        [userId, search, topic, resourceType]
    );

    return rows;
}