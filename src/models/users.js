import { pool } from '../db.js';

export async function createUser({ firstName, email, passwordHash }) {
    const { rowCount } = await pool.query(
        `INSERT INTO users (first_name, email, password_hash)
         VALUES ($1, $2, $3)
         ON CONFLICT (email) DO NOTHING`,
        [firstName, email, passwordHash]
    );

    return rowCount > 0;
}

export async function findUserByEmail(email) {
    const { rows } = await pool.query(
        `SELECT id, first_name, password_hash
         FROM users
         WHERE email = $1`,
        [email]
    );

    return rows[0] ?? null;
}

export async function findUserRoleById(userId) {
    const { rows } = await pool.query(
        'SELECT role FROM users WHERE id = $1',
        [userId]
    );

    return rows[0]?.role ?? null;
}

export async function listUsers() {
    const { rows } = await pool.query(
        `SELECT id, first_name, email, role, created_at
         FROM users
         ORDER BY created_at DESC, id DESC`
    );

    return rows;
}

export async function updateUserRole(userId, role) {
    const allowedRoles = ['member', 'contributor', 'admin'];

    if (!allowedRoles.includes(role)) {
        return 'invalid_role';
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        await client.query(
            'LOCK TABLE users IN SHARE ROW EXCLUSIVE MODE'
        );

        const { rows } = await client.query(
            'SELECT role FROM users WHERE id = $1',
            [userId]
        );

        const user = rows[0];

        if (!user) {
            await client.query('ROLLBACK');
            return 'not_found';
        }

        if (user.role === 'admin' && role !== 'admin') {
            const { rows: counts } = await client.query(
                `SELECT COUNT(*)::integer AS total
                 FROM users
                 WHERE role = 'admin'`
            );

            if (counts[0].total <= 1) {
                await client.query('ROLLBACK');
                return 'last_admin';
            }
        }

        await client.query(
            'UPDATE users SET role = $1 WHERE id = $2',
            [role, userId]
        );

        await client.query('COMMIT');
        return 'updated';
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
}