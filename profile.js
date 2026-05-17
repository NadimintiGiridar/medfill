const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Medicine = require('../models/Medicine');

// GET user profile data
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    const medCount = await Medicine.countDocuments({ userId: req.params.id });
    if (!user) return res.status(404).json({ msg: 'User not found' });

    res.json({
      username: user.username,
      createdAt: user.createdAt,
      medCount
    });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

// UPDATE username
router.put('/:id', async (req, res) => {
  try {
    const { username } = req.body;
    await User.findByIdAndUpdate(req.params.id, { username });
    res.json({ msg: 'Username updated successfully' });
  } catch (err) {
    res.status(500).json({ msg: 'Error updating profile' });
  }
});

module.exports = router;
