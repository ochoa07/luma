import {
    listSuggestionsForReview,
    startSuggestionReview,
    recordSuggestionDecision,
    findSuggestionForReviewEdit,
    editSuggestionDuringReview,
} from '../models/suggestions.js';

export async function showReviewQueue(req, res) {
    const allowedStatuses = ['submitted', 'under_review'];

    const allowedTopics = [
        'Peace',
        'Hope',
        'Strength',
        'Feeling loved',
        'Direction',
        'Just something encouraging',
    ];

    const allowedTypes = ['Scripture', 'Quote', 'Conference talk'];

    const status = typeof req.query.status === 'string'
        ? req.query.status
        : '';

    const topic = typeof req.query.topic === 'string'
        ? req.query.topic
        : '';

    const resourceType = typeof req.query.resourceType === 'string'
        ? req.query.resourceType
        : '';

    if (
        (status && !allowedStatuses.includes(status)) ||
        (topic && !allowedTopics.includes(topic)) ||
        (resourceType && !allowedTypes.includes(resourceType))
    ) {
        return res.status(400).render('error', {
            message: 'Choose review filters from the options provided.',
        });
    }

    const suggestions = await listSuggestionsForReview({
        status,
        topic,
        resourceType,
    });

    return res.render('review-suggestions', {
        suggestions,
        reviewError: null,
        feedbackValue: '',
        errorSuggestionId: null,
        filters: { status, topic, resourceType },
    });
}

export async function startReview(req, res) {
    const id = Number(req.params.id);

    if (!/^[1-9]\d*$/.test(req.params.id) || id > 2147483647) {
        return res.status(404).render('404');
    }

    const started = await startSuggestionReview(id, req.session.userId);

    if (!started) {
        return res.status(409).render('error', {
            message: 'This suggestion is no longer available to start reviewing.',
        });
    }

    return res.redirect(303, '/review/suggestions');
}

export async function submitDecision(req, res) {
    const id = Number(req.params.id);
    const { decision, feedback } = req.body ?? {};
    const note = typeof feedback === 'string' ? feedback.trim() : '';
    const allowedDecisions = ['approved', 'needs_changes', 'rejected'];

    if (!/^[1-9]\d*$/.test(req.params.id) || id > 2147483647) {
        return res.status(404).render('404');
    }

    let reviewError = null;

    if (!allowedDecisions.includes(decision)) {
        reviewError = 'Please choose a valid review decision.';
    } else if (note.length > 500) {
        reviewError = 'Keep your feedback to 500 characters or fewer.';
    } else if (decision !== 'approved' && !note) {
        reviewError = 'Please add a reason before requesting changes or rejecting this suggestion.';
    }

    if (reviewError) {
        const suggestions = await listSuggestionsForReview();

        return res.status(400).render('review-suggestions', {
            suggestions,
            reviewError,
            feedbackValue: typeof feedback === 'string' ? feedback : '',
            errorSuggestionId: id,
        });
    }

    const saved = await recordSuggestionDecision(
        id,
        req.session.userId,
        decision,
        note || null
    );

    if (!saved) {
        return res.status(409).render('error', {
            message: 'This suggestion is no longer under review.',
        });
    }

    return res.redirect(303, '/review/suggestions');
}

export async function showReviewEdit(req, res) {
    const id = Number(req.params.id);

    if (!/^[1-9]\d*$/.test(req.params.id) || id > 2147483647) {
        return res.status(404).render('404');
    }

    const suggestion = await findSuggestionForReviewEdit(id);

    if (!suggestion) {
        return res.status(404).render('404');
    }

    return res.render('review-suggestion-edit', {
        suggestion,
        originalTitle: suggestion.title,
        originalMessage: suggestion.message,
        error: null,
    });
}

export async function submitReviewEdit(req, res) {
    const id = Number(req.params.id);

    if (!/^[1-9]\d*$/.test(req.params.id) || id > 2147483647) {
        return res.status(404).render('404');
    }

    const existing = await findSuggestionForReviewEdit(id);

    if (!existing) {
        return res.status(404).render('404');
    }

    const body = req.body ?? {};

    const title = typeof body.title === 'string'
        ? body.title.trim()
        : '';

    const message = typeof body.message === 'string'
        ? body.message.trim()
        : '';

    const originalTitle = typeof body.originalTitle === 'string'
        ? body.originalTitle
        : null;

    const originalMessage = typeof body.originalMessage === 'string'
        ? body.originalMessage
        : null;

    if (
        originalTitle !== existing.title ||
        originalMessage !== existing.message
    ) {
        return res.status(409).render('error', {
            message: 'This suggestion has changed. Return to Review suggestions and open it again before editing.',
        });
    }

    if (
        title.length === 0 ||
        title.length > 150 ||
        message.length === 0 ||
        message.length > 1000
    ) {
        return res.status(400).render('review-suggestion-edit', {
            suggestion: { id, title, message },
            originalTitle,
            originalMessage,
            error: 'Enter a title of 1–150 characters and a message of 1–1,000 characters.',
        });
    }

    if (title === existing.title && message === existing.message) {
        return res.redirect(303, '/review/suggestions');
    }

    const updated = await editSuggestionDuringReview(
        id,
        req.session.userId,
        {
            title,
            message,
            originalTitle,
            originalMessage,
        }
    );

    if (!updated) {
        return res.status(409).render('error', {
            message: 'This suggestion changed or is no longer under review. Return to Review suggestions and refresh the page.',
        });
    }

    return res.redirect(303, '/review/suggestions');
}