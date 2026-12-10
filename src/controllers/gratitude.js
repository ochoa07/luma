import {
    listEntries,
    insertEntry,
    updateEntry,
    removeEntry,
} from '../models/gratitude.js';

export async function showGratitude(req, res) {
    const error = req.query.invalid === '1'
        ? 'Write between 1 and 500 characters before saving.'
        : null;

    const { rows: recentEntries } = await listEntries(req.session.userId, {
        limit: 2,
    });

    return res.render('gratitude', { error, recentEntries });
}

export async function showJournal(req, res) {
    const search = typeof req.query.search === 'string'
        ? req.query.search.trim()
        : '';

    const startDate = typeof req.query.startDate === 'string'
        ? req.query.startDate
        : '';

    const endDate = typeof req.query.endDate === 'string'
        ? req.query.endDate
        : '';

    function isValidDate(value) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) {
            return false;
        }

        const date = new Date(`${value}T00:00:00Z`);

        return (
            !Number.isNaN(date.getTime()) &&
            date.toISOString().slice(0, 10) === value
        );
    }

    let filterError = null;

    if (search.length > 100) {
        filterError = 'Keep your search to 100 characters or fewer.';
    } else if (
        (startDate && !isValidDate(startDate)) ||
        (endDate && !isValidDate(endDate))
    ) {
        filterError = 'Choose valid start and end dates.';
    } else if (startDate && endDate && startDate > endDate) {
        filterError = 'The start date must be before or on the end date.';
    }

    let entries = [];

    if (!filterError) {
        const result = await listEntries(req.session.userId, {
            search,
            startDate,
            endDate,
        });

        entries = result.rows;
    }

    const error = req.query.invalid === '1'
        ? 'Write between 1 and 500 characters before saving changes.'
        : null;

    return res.status(filterError ? 400 : 200).render('gratitude-journal', {
        entries,
        error,
        filterError,
        filters: { search, startDate, endDate },
    });
}

export async function addEntry(req, res) {
    const entry = typeof req.body?.entry === 'string'
        ? req.body.entry.trim()
        : '';

    if (!entry || entry.length > 500) {
        return res.redirect(303, '/gratitude?invalid=1');
    }

    await insertEntry(req.session.userId, entry);
    return res.redirect(303, '/gratitude');
}

export async function editEntry(req, res) {
    const id = Number(req.params.id);
    const entry = typeof req.body?.entry === 'string'
        ? req.body.entry.trim()
        : '';

    if (!/^[1-9]\d*$/.test(req.params.id) || id > 2147483647) {
        return res.status(404).render('404');
    }

    if (!entry || entry.length > 500) {
        return res.redirect(303, '/gratitude/journal?invalid=1');
    }

    const result = await updateEntry(id, req.session.userId, entry);

    if (result.rowCount === 0) {
        return res.status(404).render('404');
    }

    return res.redirect(303, '/gratitude/journal');
}

export async function deleteEntry(req, res) {
    const id = Number(req.params.id);

    if (!/^[1-9]\d*$/.test(req.params.id) || id > 2147483647) {
        return res.status(404).render('404');
    }

    const result = await removeEntry(id, req.session.userId);

    if (result.rowCount === 0) {
        return res.status(404).render('404');
    }

    return res.redirect(303, '/gratitude/journal');
}