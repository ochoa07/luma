import { Router } from 'express';
import { createSuggestionsController } from '../controllers/suggestions.js';
import { requireSignIn } from '../middleware/require-sign-in.js';

export default function createSuggestionsRouter(options) {
    const router = Router();

    const {
        showSuggestions,
        submitSuggestion,
        showEditSuggestion,
        submitSuggestionEdit,
        deleteSuggestion,
    } = createSuggestionsController(options);

    router.use(requireSignIn);

    router.get('/', showSuggestions);
    router.post('/', submitSuggestion);
    router.get('/:id/edit', showEditSuggestion);
    router.post('/:id/edit', submitSuggestionEdit);
    router.post('/:id/delete', deleteSuggestion);

    return router;
}