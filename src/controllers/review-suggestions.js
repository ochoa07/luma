import {
    listSuggestionsForReview,
    startSuggestionReview,
    recordSuggestionDecision,
} from '../models/suggestions.js';

export async function showReviewQueue(req, res) {
    const suggestions = await listSuggestionsForReview();

    return res.render('review-suggestions', {
        suggestions,
        reviewError: null,
        feedbackValue: '',
        errorSuggestionId: null,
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