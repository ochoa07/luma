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
        const text = (value) =>
            typeof value === 'string' ? value.trim() : '';

        return {
            title: text(body?.title),
            message: text(body?.message),
            topic: text(body?.topic),
            resource_type: text(body?.resourceType),
            author: text(body?.author),
            source: text(body?.source),
            source_url: text(body?.sourceUrl),
            is_published: body?.isPublished === 'on',
        };
    }

    function isValidSourceUrl(value) {
        if (!value) return true;

        try {
            const url = new URL(value);

            return (
                ['https:', 'http:'].includes(url.protocol) &&
                !url.username &&
                !url.password
            );
        } catch {
            return false;
        }
    }

    function validationError(resource) {
        if (
            !resource.title ||
            resource.title.length > 150 ||
            !resource.message ||
            resource.message.length > 1000 ||
            !topics.includes(resource.topic) ||
            !types.includes(resource.resource_type)
        ) {
            return 'Enter a title of 1–150 characters, a message of 1–1,000 characters, and choose a topic and resource type.';
        }

        if (resource.author.length > 150 || resource.source.length > 250) {
            return 'Keep the author to 150 characters and the source to 250 characters or fewer.';
        }

        if (
            resource.source_url.length > 2000 ||
            !isValidSourceUrl(resource.source_url)
        ) {
            return 'Enter a valid source URL starting with https:// or http://, with no more than 2,000 characters.';
        }

        return null;
    }

    function modelValues(resource) {
        return {
            title: resource.title,
            message: resource.message,
            topic: resource.topic,
            resourceType: resource.resource_type,
            isPublished: resource.is_published,
            author: resource.author || null,
            source: resource.source || null,
            sourceUrl: resource.source_url || null,
        };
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
                author: '',
                source: '',
                source_url: '',
                is_published: false,
            },
        });
    }

    async function submitResource(req, res) {
        const resource = readResource(req.body);
        const error = validationError(resource);

        if (error) {
            return renderForm(res, { resource, error, status: 400 });
        }

        await createResource(modelValues(resource));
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
        const error = validationError(resource);

        if (error) {
            return renderForm(res, { resource, error, status: 400 });
        }

        const updated = await updateResource(id, modelValues(resource));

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