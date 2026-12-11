import { findComfortResource } from '../models/resources.js';
import { parseId } from '../utils/parse-id.js';

const feelings = ['Calm', 'Tired', 'Worried', 'Hopeful'];

const acceptedFeelings = [
    ...feelings,
    'Stressed',
    'Sad',
    'Lonely',
    'Grateful',
    'Not sure',
];

export function createCheckInController({ topics, types }) {
    function showCheckIn(req, res) {
        return res.render('check-in', {
            feelings,
            error: null,
        });
    }

    function submitCheckIn(req, res, next) {
        if (req.body?.action === 'skip') {
            delete req.session.checkInDraft;
        } else {
            const reflection = req.body?.reflection;
            const submitted = req.body?.feelings ?? [];
            const selected = Array.isArray(submitted)
                ? submitted
                : [submitted];

            if (
                typeof reflection !== 'string' ||
                reflection.length > 500 ||
                selected.some((feeling) => !acceptedFeelings.includes(feeling))
            ) {
                return res.status(400).render('check-in', {
                    feelings,
                    error: 'Keep your note to 500 characters or fewer and choose from the feelings shown.',
                });
            }

            req.session.checkInDraft = {
                reflection: reflection.trim(),
                feelings: [...new Set(selected)],
            };
        }

        req.session.save((error) => {
            if (error) {
                return next(error);
            }

            return res.redirect(303, '/check-in/comfort');
        });
    }

    function renderComfortForm(res, error = null, status = 200) {
        return res.status(status).render('check-in-comfort', {
            topics,
            types,
            resource: null,
            error,
        });
    }

    function showComfort(req, res) {
        return renderComfortForm(res);
    }

    async function submitComfort(req, res) {
        const { topic, resourceType, previousId } = req.body ?? {};

        if (!topics.includes(topic) || !types.includes(resourceType)) {
            return renderComfortForm(
                res,
                'Choose what would help and what kind of message you’d like.',
                400
            );
        }

        const excludeId = parseId(previousId);

        if (previousId !== undefined && excludeId === null) {
            return renderComfortForm(
                res,
                'Please choose your topic and message type again.',
                400
            );
        }

        const resource = await findComfortResource(
            topic,
            resourceType,
            excludeId
        );

        if (!resource) {
            return renderComfortForm(
                res,
                'There’s no message available yet. Try another option.'
            );
        }

        return res.render('comfort-result', {
            resource,
            selectedTopic: topic,
            selectedType: resourceType,
            notice: resource.id === excludeId
                ? 'This is our only message matching these choices right now. Explore the library for more comfort.'
                : null,
        });
    }

    return {
        showCheckIn,
        submitCheckIn,
        showComfort,
        submitComfort,
    };
}