import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import { authMiddleware } from './middleware/auth.js';
import { progressRouter } from './routes/progress.js';
import { roadmapRouter } from './routes/roadmaps.js';

const app = express();

app.use(helmet());
app.use(express.json());
app.use(cors({ origin: process.env.CORS_ORIGIN, credentials: true }));
app.use(morgan('dev'));


app.get('/api/health', (req, res) => res.json({ ok: true }));

app.use('/api', authMiddleware);
app.use('/api/progress', progressRouter);
app.use('/api/roadmaps', roadmapRouter);

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`API listening on http://localhost:${port}`));
