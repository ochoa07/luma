import express from 'express';
import { fileURLToPath } from 'node:url';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import { pool } from './db.js';
import authRouter from './routes/auth.js';
import gratitudeRouter from './routes/gratitude.js';
import createCheckInRouter from './routes/check-in.js';
import createSuggestionsRouter from './routes/suggestions.js';
import reviewSuggestionsRouter from './routes/review-suggestions.js';
import savedResourcesRouter from './routes/saved-resources.js';
import { errorHandler } from './middleware/error-handler.js';
import adminRouter from './routes/admin.js';
import createAdminResourcesRouter from './routes/admin-resources.js';
import adminSuggestionsRouter from './routes/admin-suggestions.js';
import adminUsersRouter from './routes/admin-users.js';
import { findUserRoleById } from './models/users.js';
import { currentUser } from './middleware/current-user.js';
import resourcesRouter from './routes/resources.js';
import aboutRouter from './routes/about.js';

const app = express();
const port = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === 'production';
const sessionSecret = process.env.SESSION_SECRET;
const PgSessionStore = connectPgSimple(session);

if (!sessionSecret) {
    throw new Error('SESSION_SECRET is missing.');
}

app.set('view engine', 'ejs');
app.set('views', fileURLToPath(new URL('./views/', import.meta.url)));

if (isProduction) {
    app.set('trust proxy', 1);
}

app.use(express.static(fileURLToPath(new URL('./public/', import.meta.url))));
app.use(express.urlencoded({ extended: false }));
app.use(session({
    store: new PgSessionStore({
        pool,
        createTableIfMissing: true,
    }),
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: isProduction,
    },
}));

app.use((req, res, next) => {
    res.locals.currentPath = req.path;
    next();
});

app.use(currentUser);

const comfortTopics = [
    'Peace', 'Hope', 'Strength', 'Feeling loved', 'Direction',
    'Just something encouraging',
];

const resourceTypes = ['Anything', 'Scripture', 'Quote', 'Conference talk'];

app.get('/', async (req, res) => {
    const role = req.session.userId
        ? await findUserRoleById(req.session.userId)
        : null;

    return res.render('home', {
        firstName: req.session.firstName ?? null,
        role,
    });
});

app.use(authRouter);

app.use('/check-in', createCheckInRouter({
    topics: comfortTopics,
    types: resourceTypes,
}));

app.use('/gratitude', gratitudeRouter);
app.use(savedResourcesRouter);
app.use('/resources', resourcesRouter);

app.use('/suggestions', createSuggestionsRouter({
    topics: comfortTopics,
    types: resourceTypes.filter((type) => type !== 'Anything'),
}));

app.use('/review/suggestions', reviewSuggestionsRouter);

app.use('/admin', adminRouter);

app.use('/admin/resources', createAdminResourcesRouter({
    topics: comfortTopics,
    types: resourceTypes.filter((type) => type !== 'Anything'),
}));

app.use('/admin/suggestions', adminSuggestionsRouter);

app.use('/admin/users', adminUsersRouter);

app.use('/about', aboutRouter);

app.use((req, res) => {
    return res.status(404).render('404');
});

app.use(errorHandler);

app.listen(port, '0.0.0.0', () => {
    console.log(`Luma is running on port ${port}`);
});