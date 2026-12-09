import { Router } from 'express';
import User from '../models/User.js';
import AccessLog from '../models/AccessLog.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();
router.use(protect, adminOnly);

router.get('/users', async (req, res) => {
  const users = await User.find().select('-passwordHash');
  res.json(users);
});

router.put('/users/:id/grant', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (user.role !== 'USER') return res.status(400).json({ error: 'Can only grant to USER accounts' });
    if (user.accessStatus === 'ACTIVE') return res.status(409).json({ error: 'Already active' });

    user.accessStatus = 'ACTIVE';
    await user.save();

    await AccessLog.create({
      userId: user._id,
      action: 'GRANTED',
      reason: req.body?.reason || null,
      performedBy: req.user._id
    });

    res.json({ message: 'Access granted' });
  } catch (err) {
    res.status(500).json({ error: 'Grant failed' });
  }
});

router.put('/users/:id/revoke', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (user.role !== 'USER') return res.status(400).json({ error: 'Can only revoke USER accounts' });
    if (user.accessStatus === 'REVOKED') return res.status(409).json({ error: 'Already revoked' });

    user.accessStatus = 'REVOKED';
    await user.save();

    await AccessLog.create({
      userId: user._id,
      action: 'REVOKED',
      reason: req.body?.reason || null,
      performedBy: req.user._id
    });

    res.json({ message: 'Access revoked' });
  } catch (err) {
    res.status(500).json({ error: 'Revoke failed' });
  }
});

router.get('/history', async (req, res) => {
  try {
    const filter = req.query.userId ? { userId: req.query.userId } : {};
    const logs = await AccessLog.find(filter)
      .populate({ path: 'userId', select: 'name', transform: (user, id) => user || { _id: id, name: 'Deleted identity' } })
      .populate({ path: 'performedBy', select: 'name', transform: (user, id) => user || { _id: id, name: 'Deleted identity' } })
      .sort({ createdAt: -1 });
    res.json(logs);
  } catch {
    res.status(500).json({ error: 'Failed to load access history' });
  }
});

export default router;   