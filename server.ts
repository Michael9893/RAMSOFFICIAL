import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import { getOrCreateUser } from './src/db/users.ts';
import {
  createFeedbackRecord,
  createTicketRecord,
  getFeedbacksForUser,
  getTicketsForUser,
} from './src/db/records.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

// Sync / retrieve authenticated PostgreSQL user profile
app.get('/api/users/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user?.uid;
    const email = req.user?.email || '';
    const name = typeof req.user?.name === 'string' ? req.user.name : undefined;

    if (!uid) {
      return res.status(401).json({ error: 'Unauthorized: Missing user identity' });
    }

    const user = await getOrCreateUser(uid, email, name);
    res.json({ user });
  } catch (error: unknown) {
    console.error('Failed to sync user profile:', error);
    const message = error instanceof Error ? error.message : 'Failed to load user profile';
    res.status(500).json({ error: message });
  }
});

// Get tickets belonging to authenticated user
app.get('/api/tickets', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user?.uid;
    if (!uid) {
      return res.status(401).json({ error: 'Unauthorized: Missing user identity' });
    }
    const items = await getTicketsForUser(uid);
    res.json({ tickets: items });
  } catch (error: unknown) {
    console.error('Failed to fetch tickets:', error);
    const message = error instanceof Error ? error.message : 'Failed to fetch tickets';
    res.status(500).json({ error: message });
  }
});

// Create ticket for authenticated user
app.post('/api/tickets', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user?.uid;
    const email = req.user?.email || '';
    if (!uid) {
      return res.status(401).json({ error: 'Unauthorized: Missing user identity' });
    }

    const {
      title,
      category,
      priority,
      requesterName,
      requesterEmail,
      requesterOffice,
      description,
    } = req.body || {};

    if (
      typeof title !== 'string' ||
      !title.trim() ||
      typeof category !== 'string' ||
      !category.trim() ||
      typeof requesterName !== 'string' ||
      !requesterName.trim() ||
      typeof requesterOffice !== 'string' ||
      !requesterOffice.trim() ||
      typeof description !== 'string' ||
      !description.trim()
    ) {
      return res.status(400).json({ error: 'Invalid or missing required ticket fields' });
    }

    const dbUser = await getOrCreateUser(uid, email);
    const ticketNumber = `RAMS-TKT-${new Date().getFullYear()}-${Date.now().toString().slice(-4)}`;

    const created = await createTicketRecord({
      userId: dbUser.id,
      ticketNumber,
      title: title.trim().slice(0, 200),
      category: category.trim().slice(0, 150),
      priority: typeof priority === 'string' ? priority.trim().slice(0, 20) : 'Medium',
      requesterName: requesterName.trim().slice(0, 120),
      requesterEmail:
        typeof requesterEmail === 'string' && requesterEmail.trim()
          ? requesterEmail.trim().slice(0, 150)
          : email,
      requesterOffice: requesterOffice.trim().slice(0, 150),
      description: description.trim().slice(0, 2000),
    });

    res.status(201).json({ ticket: created });
  } catch (error: unknown) {
    console.error('Failed to create ticket:', error);
    const message = error instanceof Error ? error.message : 'Failed to create ticket';
    res.status(500).json({ error: message });
  }
});

// Get satisfaction feedbacks belonging to authenticated user
app.get('/api/feedbacks', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user?.uid;
    if (!uid) {
      return res.status(401).json({ error: 'Unauthorized: Missing user identity' });
    }
    const items = await getFeedbacksForUser(uid);
    res.json({ feedbacks: items });
  } catch (error: unknown) {
    console.error('Failed to fetch feedbacks:', error);
    const message = error instanceof Error ? error.message : 'Failed to fetch feedbacks';
    res.status(500).json({ error: message });
  }
});

// Create satisfaction feedback for authenticated user
app.post('/api/feedbacks', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user?.uid;
    const email = req.user?.email || '';
    if (!uid) {
      return res.status(401).json({ error: 'Unauthorized: Missing user identity' });
    }

    const {
      clientName,
      clientEmail,
      clientOffice,
      clientType,
      serviceAvailed,
      dateAvailed,
      overallRating,
      comments,
    } = req.body || {};

    if (
      typeof serviceAvailed !== 'string' ||
      !serviceAvailed.trim() ||
      typeof dateAvailed !== 'string' ||
      !dateAvailed.trim() ||
      typeof overallRating !== 'number' ||
      overallRating < 1 ||
      overallRating > 5
    ) {
      return res.status(400).json({ error: 'Invalid or missing required feedback fields' });
    }

    const dbUser = await getOrCreateUser(uid, email);
    const created = await createFeedbackRecord({
      userId: dbUser.id,
      clientName: typeof clientName === 'string' ? clientName.trim().slice(0, 120) : undefined,
      clientEmail: typeof clientEmail === 'string' ? clientEmail.trim().slice(0, 150) : undefined,
      clientOffice: typeof clientOffice === 'string' ? clientOffice.trim().slice(0, 150) : undefined,
      clientType: typeof clientType === 'string' ? clientType.trim().slice(0, 60) : undefined,
      serviceAvailed: serviceAvailed.trim().slice(0, 200),
      dateAvailed: dateAvailed.trim().slice(0, 40),
      overallRating: Math.round(overallRating),
      comments: typeof comments === 'string' ? comments.trim().slice(0, 2000) : undefined,
    });

    res.status(201).json({ feedback: created });
  } catch (error: unknown) {
    console.error('Failed to save feedback:', error);
    const message = error instanceof Error ? error.message : 'Failed to save feedback';
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
