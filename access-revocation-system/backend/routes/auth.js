import { Router } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';

const router = Router();

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, adminCode } = req.body;

    if (await User.findOne({ email: email.toLowerCase() }))
      return res.status(409).json({ error: 'EMAIL_TAKEN' });

    let finalRole = 'USER';
    if (role === 'ADMIN') {
      const code = process.env.ADMIN_SIGNUP_CODE || '';
      if (!code) return res.status(403).json({ error: 'ADMIN_SIGNUP_DISABLED' });
      if (adminCode !== code) return res.status(403).json({ error: 'INVALID_ADMIN_CODE' });
      finalRole = 'ADMIN';
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, passwordHash, role: finalRole });

    res.status(201).json({ id: user._id });
  } catch (err) {
    res.status(500).json({ error: 'Registration failed' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user || !(await bcrypt.compare(password, user.passwordHash)))
      return res.status(401).json({ error: 'INVALID_CREDENTIALS' });

    const token = generateToken(user);
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role, accessStatus: user.accessStatus } });
  } catch (err) {
    res.status(500).json({ error: 'Login failed' });
  }
});

export default router;   