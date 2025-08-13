import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import authRoutes from './routes/auth.js';
import { FRONTEND_ORIGIN, PORT } from './config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(express.json());

// You can keep CORS but usually no longer needed when same origin (optional)
app.use(cors({ origin: FRONTEND_ORIGIN, credentials: true }));

// API routes
app.use('/api', authRoutes);

// Serve static files from Vue build
app.use(express.static(path.join(__dirname, '../../client/dist')));

// Serve index.html for any non-API routes (for client-side routing support)
app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(__dirname, '../../client/dist/index.html'));
  } else {
    res.status(404).send('API route not found');
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

