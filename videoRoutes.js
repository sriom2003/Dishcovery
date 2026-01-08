const express = require('express');
const router = express.Router();
const multer = require('multer');
const Video = require('../models/Video');
const Comment = require('../models/Comment');
const auth = require('../middleware/authMiddleware');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

router.post('/upload', auth, upload.fields([
  { name: 'video', maxCount: 1 },
  { name: 'thumbnail', maxCount: 1 }
]), async (req, res) => {
  const { title, description, tags, isTextRecipe, textContent } = req.body;
  const video = new Video({
    title, description,
    videoUrl: req.files['video'] ? req.files['video'][0].path : '',
    thumbnailUrl: req.files['thumbnail'] ? req.files['thumbnail'][0].path : '',
    isTextRecipe: isTextRecipe === 'true',
    textContent,
    uploader: req.user.userId,
    tags: tags ? JSON.parse(tags) : []
  });
  await video.save();
  res.status(201).json({ message: 'Video uploaded', video });
});

// Add comment
router.post('/:id/comments', auth, async (req, res) => {
  const comment = new Comment({
    video: req.params.id,
    user: req.user.userId,
    text: req.body.text
  });
  await comment.save();
  res.status(201).json(comment);
});

// Get comments for a video
router.get('/:id/comments', async (req, res) => {
  const comments = await Comment.find({ video: req.params.id })
    .populate('user', 'name')
    .sort({ createdAt: -1 });
  res.json(comments);
});

module.exports = router;
