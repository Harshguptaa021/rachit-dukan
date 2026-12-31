import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mongoose from 'mongoose';
import api from './routes/api.js';

const app = express();
app.set('trust proxy', 1);
app.use(helmet(), cors({ origin: process.env.CLIENT_URL }), express.json({ limit: '1mb' }));
app.get('/health', (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({ status: connected ? 'ok' : 'unavailable' });
});
app.use('/api', api);
app.use((err, req, res, next) => {
  const status = err.status || (['ZodError', 'ValidationError', 'CastError'].includes(err.name) ? 400 : 500);
  if (status === 500) console.error(err);
  res.status(status).json({ message: err.issues?.[0]?.message || (status === 500 ? 'Server error' : err.message) });
});
await mongoose.connect(process.env.MONGO_URI);
app.listen(process.env.PORT || 5000, () => console.log('API running'));
