import { listPublishedResources } from '../models/resources.js';

const topics = [
    'Peace',
    'Hope',
    'Strength',
    'Feeling loved',
    'Direction',
    'Just something encouraging',
];

const types = ['Scripture', 'Quote', 'Conference talk'];

export async function showResourceLibrary(req, res) {
    const search = typeof req.query.search === 'string'
        ? req.query.search.trim()
        : '';

    const topic = typeof req.query.topic === 'string'
        ? req.query.topic
        : '';

    const resourceType = typeof req.query.resourceType === 'string'
        ? req.query.resourceType
        : '';

    let searchError = null;

    if (search.length > 100) {
        searchError = 'Keep your search to 100 characters or fewer.';
    } else if (topic && !topics.includes(topic)) {
        searchError = 'Choose a topic from the list.';
    } else if (resourceType && !types.includes(resourceType)) {
        searchError = 'Choose a resource type from the list.';
    }

    const resources = searchError
        ? []
        : await listPublishedResources(req.session.userId, {
            search,
            topic,
            resourceType,
        });

    return res.status(searchError ? 400 : 200).render('resources', {
        resources,
        search,
        topic,
        resourceType,
        topics,
        types,
        searchError,
    });
}