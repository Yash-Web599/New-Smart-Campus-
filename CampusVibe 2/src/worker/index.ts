import { Hono } from "hono";
import { cors } from "hono/cors";
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import {
  exchangeCodeForSessionToken,
  getOAuthRedirectUrl,
  authMiddleware,
  deleteSession,
  MOCHA_SESSION_TOKEN_COOKIE_NAME,
} from "@getmocha/users-service/backend";
import { getCookie, setCookie } from "hono/cookie";
import OpenAI from 'openai';

const app = new Hono<{ Bindings: Env }>();

app.use('*', cors({
  origin: ['http://localhost:5173'],
  credentials: true,
}));

// Auth endpoints
app.get('/api/oauth/google/redirect_url', async (c) => {
  const redirectUrl = await getOAuthRedirectUrl('google', {
    apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
    apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
  });

  return c.json({ redirectUrl }, 200);
});

app.post("/api/sessions", zValidator('json', z.object({ code: z.string() })), async (c) => {
  const { code } = c.req.valid('json');

  const sessionToken = await exchangeCodeForSessionToken(code, {
    apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
    apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
  });

  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: true,
    maxAge: 60 * 24 * 60 * 60, // 60 days
  });

  return c.json({ success: true }, 200);
});

app.get("/api/users/me", authMiddleware, async (c) => {
  const mochaUser = c.get("user");
  
  if (!mochaUser) {
    return c.json({ error: 'User not found' }, 401);
  }
  
  // Create or update user in our database
  const existingUser = await c.env.DB.prepare(
    "SELECT * FROM users WHERE id = ?"
  ).bind(mochaUser.id).first();

  if (!existingUser) {
    await c.env.DB.prepare(
      "INSERT INTO users (id, email, name, total_points) VALUES (?, ?, ?, ?)"
    ).bind(
      mochaUser.id,
      mochaUser.email,
      mochaUser.google_user_data.name || mochaUser.email,
      0
    ).run();
  }

  return c.json(mochaUser);
});

app.get('/api/logout', async (c) => {
  const sessionToken = getCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME);

  if (typeof sessionToken === 'string') {
    await deleteSession(sessionToken, {
      apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
      apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
    });
  }

  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, '', {
    httpOnly: true,
    path: '/',
    sameSite: 'none',
    secure: true,
    maxAge: 0,
  });

  return c.json({ success: true }, 200);
});

// Mood tracking endpoints
app.post('/api/moods', authMiddleware, zValidator('json', z.object({
  mood: z.enum(['happy', 'sad', 'stressed', 'neutral', 'excited', 'anxious']),
  notes: z.string().optional()
})), async (c) => {
  const user = c.get('user');
  if (!user) {
    return c.json({ error: 'User not found' }, 401);
  }

  const { mood, notes } = c.req.valid('json');

  const result = await c.env.DB.prepare(
    "INSERT INTO mood_entries (user_id, mood, notes) VALUES (?, ?, ?)"
  ).bind(user.id, mood, notes || null).run();

  // Award points for mood logging
  await c.env.DB.prepare(
    "UPDATE users SET total_points = total_points + 5 WHERE id = ?"
  ).bind(user.id).run();

  // Check for mood tracking badge
  const moodCount = await c.env.DB.prepare(
    "SELECT COUNT(*) as count FROM mood_entries WHERE user_id = ?"
  ).bind(user.id).first() as { count: number };

  if (moodCount.count === 5) {
    await c.env.DB.prepare(
      "INSERT INTO user_badges (user_id, badge_type, badge_name) VALUES (?, ?, ?)"
    ).bind(user.id, 'mood_tracker', 'Mood Master').run();
  }

  return c.json({ id: result.meta.last_row_id, mood, notes }, 201);
});

app.get('/api/moods', authMiddleware, async (c) => {
  const user = c.get('user');
  if (!user) {
    return c.json({ error: 'User not found' }, 401);
  }
  
  const moods = await c.env.DB.prepare(
    "SELECT * FROM mood_entries WHERE user_id = ? ORDER BY created_at DESC LIMIT 30"
  ).bind(user.id).all();

  return c.json(moods.results);
});

// SOS endpoints
app.post('/api/sos', authMiddleware, zValidator('json', z.object({
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  message: z.string().optional()
})), async (c) => {
  const user = c.get('user');
  if (!user) {
    return c.json({ error: 'User not found' }, 401);
  }

  const { latitude, longitude, message } = c.req.valid('json');

  const result = await c.env.DB.prepare(
    "INSERT INTO sos_alerts (user_id, latitude, longitude, message) VALUES (?, ?, ?, ?)"
  ).bind(user.id, latitude || null, longitude || null, message || null).run();

  return c.json({ 
    id: result.meta.last_row_id, 
    message: 'SOS alert sent successfully',
    timestamp: new Date().toISOString()
  }, 201);
});

app.get('/api/sos', authMiddleware, async (c) => {
  const alerts = await c.env.DB.prepare(
    "SELECT sa.*, u.name as user_name, u.email as user_email FROM sos_alerts sa JOIN users u ON sa.user_id = u.id ORDER BY sa.created_at DESC"
  ).all();

  return c.json(alerts.results);
});

// Eco actions endpoints
app.post('/api/eco-actions', authMiddleware, zValidator('json', z.object({
  action_type: z.enum(['energy_saved', 'waste_reduced', 'used_bicycle', 'recycled', 'water_saved']),
  description: z.string().optional()
})), async (c) => {
  const user = c.get('user');
  if (!user) {
    return c.json({ error: 'User not found' }, 401);
  }

  const { action_type, description } = c.req.valid('json');

  const points = 15; // Points for eco actions

  const result = await c.env.DB.prepare(
    "INSERT INTO eco_actions (user_id, action_type, description, points_earned) VALUES (?, ?, ?, ?)"
  ).bind(user.id, action_type, description || null, points).run();

  // Award points
  await c.env.DB.prepare(
    "UPDATE users SET total_points = total_points + ? WHERE id = ?"
  ).bind(points, user.id).run();

  // Check for eco warrior badge
  const ecoCount = await c.env.DB.prepare(
    "SELECT COUNT(*) as count FROM eco_actions WHERE user_id = ?"
  ).bind(user.id).first() as { count: number };

  if (ecoCount.count === 3) {
    await c.env.DB.prepare(
      "INSERT INTO user_badges (user_id, badge_type, badge_name) VALUES (?, ?, ?)"
    ).bind(user.id, 'eco_warrior', 'Eco Champion').run();
  }

  return c.json({ id: result.meta.last_row_id, action_type, description, points_earned: points }, 201);
});

// Leaderboard endpoint
app.get('/api/leaderboard', authMiddleware, async (c) => {
  const leaderboard = await c.env.DB.prepare(
    "SELECT id, name, email, total_points FROM users ORDER BY total_points DESC LIMIT 10"
  ).all();

  return c.json(leaderboard.results);
});

// User profile endpoint
app.get('/api/profile', authMiddleware, async (c) => {
  const user = c.get('user');
  if (!user) {
    return c.json({ error: 'User not found' }, 401);
  }
  
  const userProfile = await c.env.DB.prepare(
    "SELECT * FROM users WHERE id = ?"
  ).bind(user.id).first();

  const badges = await c.env.DB.prepare(
    "SELECT * FROM user_badges WHERE user_id = ? ORDER BY earned_at DESC"
  ).bind(user.id).all();

  const stats = await c.env.DB.prepare(`
    SELECT 
      (SELECT COUNT(*) FROM mood_entries WHERE user_id = ?) as mood_count,
      (SELECT COUNT(*) FROM eco_actions WHERE user_id = ?) as eco_count,
      (SELECT COUNT(*) FROM sos_alerts WHERE user_id = ?) as sos_count
  `).bind(user.id, user.id, user.id).first();

  return c.json({
    ...userProfile,
    badges: badges.results,
    stats
  });
});

// AI Chat endpoint
app.post('/api/chat', authMiddleware, zValidator('json', z.object({
  message: z.string(),
  conversation: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string()
  })).optional()
})), async (c) => {
  const user = c.get('user');
  if (!user) {
    return c.json({ error: 'User not found' }, 401);
  }

  const { message, conversation = [] } = c.req.valid('json');

  try {
    const openai = new OpenAI({
      apiKey: c.env.OPENAI_API_KEY,
    });

    const messages = [
      {
        role: 'system' as const,
        content: 'You are a helpful AI assistant for CampusVibe, a wellness app for college students. You can answer questions about anything - academics, mental health, campus life, technology, entertainment, or any other topic. Be friendly, supportive, and informative in your responses.'
      },
      ...conversation.slice(-10), // Keep last 10 messages for context
      {
        role: 'user' as const,
        content: message
      }
    ];

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages,
      max_tokens: 500,
      temperature: 0.7,
    });

    const response = completion.choices[0].message.content || 'Sorry, I could not generate a response.';

    return c.json({ 
      response,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('OpenAI API error:', error);
    return c.json({ 
      error: 'Sorry, I am having trouble processing your request right now. Please try again later.' 
    }, 500);
  }
});

export default app;
