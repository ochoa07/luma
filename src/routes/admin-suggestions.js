import { Router } from 'express';
import {
    showApprovedSuggestions,
    submitPublication,
} from '../controllers/admin-suggestions.js';
import { requireSignIn } from '../middleware/require-sign-in.js';
import { requireAdmin } from '../middleware/require-admin.js';

const router = Router();

router.use(requireSignIn, requireAdmin);

router.get('/', showApprovedSuggestions);
router.post('/:id/publish', submitPublication);

export default router;