import {
    listSavedResources,
    saveResource,
    unsaveResource,
} from '../models/resources.js';

export async function showSavedResources(req, res) {
    const types = ['Scripture', 'Quote', 'Conference talk'];

    const search = typeof req.query.search === 'string'
        ? req.query.search.trim()
        : '';

    const resourceType = typeof req.query.resourceType === 'string'
        ? req.query.resourceType
        : '';

    let searchError = null;

    if (search.length > 100) {
        searchError = 'Keep your search to 100 characters or fewer.';
    } else if (resourceType && !types.includes(resourceType)) {
        searchError = 'Choose a resource type from the list.';
    }

    const resources = searchError
        ? []
        : await listSavedResources(req.session.userId, {
            search,
            resourceType,
        });

    return res.status(searchError ? 400 : 200).render('saved', {
        resources,
        search,
        resourceType,
        types,
        searchError,
    });
}

export async function saveMessage(req, res) {
    const id = Number(req.params.id);

    if (!/^[1-9]\d*$/.test(req.params.id) || id > 2147483647) {
        return res.status(404).send('Message not found.');
    }

    await saveResource(req.session.userId, id);
    return res.redirect(303, '/saved');
}

export async function unsaveMessage(req, res) {
    const id = Number(req.params.id);

    if (!/^[1-9]\d*$/.test(req.params.id) || id > 2147483647) {
        return res.status(404).send('Message not found.');
    }

    await unsaveResource(req.session.userId, id);
    return res.redirect(303, '/saved');
}