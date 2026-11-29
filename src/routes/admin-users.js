import { Router } from 'express';
import {
    showUsers,
    submitRoleChange,
} from '../controllers/admin-users.js';
import { requireSignIn } from '../middleware/require-sign-in.js';
import { requireAdmin } from '../middleware/require-admin.js';

const router = Router();

router.use(requireSignIn, requireAdmin);

router.get('/', showUsers);
router.post('/:id/role', submitRoleChange);

export default router;