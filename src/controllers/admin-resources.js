import {
    listAllResources,
    findResourceById,
    createResource,
    updateResource,
    deleteResource,
} from '../models/resources.js';

export function createAdminResourcesController({ topics, types }) {
    function renderForm(res, { resource, error = null, status = 200 }) {
        return res.status(status).render('admin-resource-form', {
            resource,
            topics,
            types,
            error,
        });
    }

    function readResource(body) {
        return {
            title: typeof body?.title === 'string' ? body.title.trim() : '',
            message: typeof body?.message === 'string' ? body.message.trim() : '',
            topic: typeof body?.topic === 'string' ? body.topic : '',
            resource_type: typeof body?.resourceType === 'string'
                ? body.resourceType
                : '',
            is_published: body?.isPublished === 'on',
        };
    }

    function isValidResource(resource) {
        return (
            resource.title.length > 0 &&
            resource.title.length <= 150 &&
            resource.message.length > 0 &&
            resource.message.length <= 1000 &&
            topics.includes(resource.topic) &&
            types.includes(resource.resource_type)
        );
    }

    function isValidId(value) {
        return /^[1-9]\d*$/.test(value) && Number(value) <= 2147483647;
    }

    function showNotFound(res) {
        return res.status(404).render('404');
    }

    async function showResources(req, res) {
        const resources = await listAllResources();

        return res.render('admin-resources', { resources });
    }

    function showCreateForm(req, res) {
        return renderForm(res, {
            resource: {
                title: '',
                message: '',
                topic: '',
                resource_type: '',
                is_published: false,
            },
        });
    }

    async function submitResource(req, res) {
        const resource = readResource(req.body);

        if (!isValidResource(resource)) {
            return renderForm(res, {
                resource,
                error: 'Enter a title of 1–150 characters, a message of 1–1,000 characters, and choose a topic and resource type.',
                status: 400,
            });
        }

        await createResource({
            title: resource.title,
            message: resource.message,
            topic: resource.topic,
            resourceType: resource.resource_type,
            isPublished: resource.is_published,
        });

        return res.redirect(303, '/admin/resources');
    }

    async function showEditForm(req, res) {
        if (!isValidId(req.params.id)) {
            return showNotFound(res);
        }

        const resource = await findResourceById(Number(req.params.id));

        if (!resource) {
            return showNotFound(res);
        }

        return renderForm(res, { resource });
    }

    async function submitEdit(req, res) {
        if (!isValidId(req.params.id)) {
            return showNotFound(res);
        }

        const id = Number(req.params.id);
        const existingResource = await findResourceById(id);

        if (!existingResource) {
            return showNotFound(res);
        }

        const resource = { ...readResource(req.body), id };

        if (!isValidResource(resource)) {
            return renderForm(res, {
                resource,
                error: 'Enter a title of 1–150 characters, a message of 1–1,000 characters, and choose a topic and resource type.',
                status: 400,
            });
        }

        const updated = await updateResource(id, {
            title: resource.title,
            message: resource.message,
            topic: resource.topic,
            resourceType: resource.resource_type,
            isPublished: resource.is_published,
        });

        if (!updated) {
            return showNotFound(res);
        }

        return res.redirect(303, '/admin/resources');
    }

    async function submitDelete(req, res) {
        if (!isValidId(req.params.id)) {
            return showNotFound(res);
        }

        const deleted = await deleteResource(Number(req.params.id));

        if (!deleted) {
            return showNotFound(res);
        }

        return res.redirect(303, '/admin/resources');
    }

    return {
        showResources,
        showCreateForm,
        submitResource,
        showEditForm,
        submitEdit,
        submitDelete,
    };
}