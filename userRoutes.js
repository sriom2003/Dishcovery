const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Video = require('../models/Video');
const auth = require('../middleware/authMiddleware');

// Get user profile & uploaded videos
router.get('/:id', async (req, res) => {
  const user = await User.findById(req.params.id).select('-password').populate('friends', 'name');
  if (!user) return res.status(404).json({ message: 'User not found' });
  const videos = await Video.find({ uploader: req.params.id });
  res.json({ user, videos });
});

module.exports = router;

