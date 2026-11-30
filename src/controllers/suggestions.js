import {
    listSuggestionsByUser,
    createSuggestion,
    findEditableSuggestion,
    resubmitSuggestion,
    deleteSuggestionByUser,
} from '../models/suggestions.js';

export function createSuggestionsController({ topics, types }) {
    function readSuggestion(body) {
        return {
            title: typeof body?.title === 'string'
                ? body.title.trim()
                : '',
            message: typeof body?.message === 'string'
                ? body.message.trim()
                : '',
            topic: typeof body?.topic === 'string'
                ? body.topic
                : '',
            resource_type: typeof body?.resourceType === 'string'
                ? body.resourceType
                : '',
        };
    }

    function isValidSuggestion(suggestion) {
        return (
            suggestion.title.length > 0 &&
            suggestion.title.length <= 150 &&
            suggestion.message.length > 0 &&
            suggestion.message.length <= 1000 &&
            topics.includes(suggestion.topic) &&
            types.includes(suggestion.resource_type)
        );
    }

    function isValidId(value) {
        return /^[1-9]\d*$/.test(value) &&
            Number(value) <= 2147483647;
    }

    async function showSuggestions(req, res) {
        const suggestions = await listSuggestionsByUser(
            req.session.userId
        );

        return res.render('suggestions', {
            suggestions,
            topics,
            types,
            invalid: req.query.invalid === '1',
        });
    }

    async function submitSuggestion(req, res) {
        const suggestion = readSuggestion(req.body);

        if (!isValidSuggestion(suggestion)) {
            return res.redirect(303, '/suggestions?invalid=1');
        }

        await createSuggestion(req.session.userId, {
            title: suggestion.title,
            message: suggestion.message,
            topic: suggestion.topic,
            resourceType: suggestion.resource_type,
        });

        return res.redirect(303, '/suggestions');
    }

    async function showEditSuggestion(req, res) {
        if (!isValidId(req.params.id)) {
            return res.status(404).render('404');
        }

        const suggestion = await findEditableSuggestion(
            Number(req.params.id),
            req.session.userId
        );

        if (!suggestion) {
            return res.status(404).render('404');
        }

        return res.render('suggestion-edit', {
            suggestion,
            topics,
            types,
            error: null,
        });
    }

    async function submitSuggestionEdit(req, res) {
        if (!isValidId(req.params.id)) {
            return res.status(404).render('404');
        }

        const id = Number(req.params.id);

        const existingSuggestion = await findEditableSuggestion(
            id,
            req.session.userId
        );

        if (!existingSuggestion) {
            return res.status(404).render('404');
        }

        const suggestion = {
            ...readSuggestion(req.body),
            id,
        };

        if (!isValidSuggestion(suggestion)) {
            return res.status(400).render('suggestion-edit', {
                suggestion,
                topics,
                types,
                error: 'Enter a title of 1–150 characters, a message of 1–1,000 characters, and choose a topic and resource type.',
            });
        }

        const resubmitted = await resubmitSuggestion(
            id,
            req.session.userId,
            {
                title: suggestion.title,
                message: suggestion.message,
                topic: suggestion.topic,
                resourceType: suggestion.resource_type,
            }
        );

        if (!resubmitted) {
            return res.status(409).render('error', {
                message: 'This suggestion is no longer available to edit. Return to My suggestions and refresh the page.',
            });
        }

        return res.redirect(303, '/suggestions');
    }

    async function deleteSuggestion(req, res) {
        if (!isValidId(req.params.id)) {
            return res.status(404).render('404');
        }

        const deleted = await deleteSuggestionByUser(
            Number(req.params.id),
            req.session.userId
        );

        if (!deleted) {
            return res.status(404).render('404');
        }

        return res.redirect(303, '/suggestions');
    }

    return {
        showSuggestions,
        submitSuggestion,
        showEditSuggestion,
        submitSuggestionEdit,
        deleteSuggestion,
    };
}