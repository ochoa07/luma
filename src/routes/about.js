import { Router } from 'express';
import { showAbout } from '../controllers/about.js';

const router = Router();

router.get('/', showAbout);

export default router;