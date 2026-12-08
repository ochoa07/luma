import { Router } from 'express';
import { showResourceLibrary } from '../controllers/resources.js';
import { requireSignIn } from '../middleware/require-sign-in.js';

const router = Router();

router.get('/', requireSignIn, showResourceLibrary);

export default router;