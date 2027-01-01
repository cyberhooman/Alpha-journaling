import express from 'express';
import fs from 'fs/promises';
import { AuthRequest, authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Private page of the owner, checked by user id.
// Everyone else gets the same 404 as when it is not configured.
router.get('/', authenticateToken, async (req: AuthRequest, res) => {
  const owner = Number(process.env.BOUNTY_OWNER_ID);
  const file = process.env.BOUNTY_FILE;
  if (!owner || !file || req.user!.id !== owner) return res.status(404).json({ error: 'Not found' });
  try {
    res.set('Cache-Control', 'no-store').json({ html: await fs.readFile(file, 'utf8') });
  } catch (error) {
    console.error('Bounty file error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
