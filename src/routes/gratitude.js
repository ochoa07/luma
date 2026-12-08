import { Router } from 'express';

import {
    showGratitude,
    showJournal,
    addEntry,
    editEntry,
    deleteEntry,
} from '../controllers/gratitude.js';

import { requireSignIn } from '../middleware/require-sign-in.js';

const router = Router();

router.use(requireSignIn);

router.get('/', showGratitude);
router.get('/journal', showJournal);

router.post('/', addEntry);
router.post('/:id/edit', editEntry);
router.post('/:id/delete', deleteEntry);

export default router;