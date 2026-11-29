import { Router } from 'express';
import { createAdminResourcesController } from '../controllers/admin-resources.js';
import { requireSignIn } from '../middleware/require-sign-in.js';
import { requireAdmin } from '../middleware/require-admin.js';

export default function createAdminResourcesRouter(options) {
    const router = Router();

    const {
        showResources,
        showCreateForm,
        submitResource,
        showEditForm,
        submitEdit,
        submitDelete,
    } = createAdminResourcesController(options);

    router.use(requireSignIn, requireAdmin);

    router.get('/', showResources);
    router.get('/new', showCreateForm);
    router.post('/', submitResource);
    router.get('/:id/edit', showEditForm);
    router.post('/:id/edit', submitEdit);
    router.post('/:id/delete', submitDelete);

    return router;
}