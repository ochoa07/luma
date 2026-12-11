import { listUsers, updateUserRole } from '../models/users.js';
import { parseId } from '../utils/parse-id.js';

const roles = ['member', 'contributor', 'admin'];

export async function showUsers(req, res) {
    const users = await listUsers();

    return res.render('admin-users', {
        users,
        roles,
        error: null,
    });
}

export async function submitRoleChange(req, res) {
    const id = parseId(req.params.id);
    const role = req.body?.role;

    if (id === null) {
        return res.status(404).render('404');
    }

    if (!roles.includes(role)) {
        const users = await listUsers();

        return res.status(400).render('admin-users', {
            users,
            roles,
            error: 'Choose a valid role.',
        });
    }

    const result = await updateUserRole(id, role);

    if (result === 'not_found') {
        return res.status(404).render('404');
    }

    if (result === 'last_admin') {
        const users = await listUsers();

        return res.status(409).render('admin-users', {
            users,
            roles,
            error: 'Luma needs at least one admin. Make another account an admin before changing this role.',
        });
    }

    return res.redirect(303, '/admin/users');
}