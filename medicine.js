const express = require('express');
const router = express.Router();
const Medicine = require('../models/Medicine');

// Add medicine
router.post('/add', async (req, res) => {
  const { userId, name, time, date } = req.body;

  const med = new Medicine({
    userId,
    name,
    time,
    date: date || new Date().toISOString().split('T')[0], // default to today's date
  });

  try {
    await med.save();
    res.json({ msg: 'Medicine added' });
  } catch (error) {
    res.status(500).json({ msg: 'Failed to add medicine' });
  }
});

// Get medicines
router.get('/:userId', async (req, res) => {
  try {
    const meds = await Medicine.find({ userId: req.params.userId });
    res.json(meds);
  } catch (error) {
    res.status(500).json({ msg: 'Failed to fetch medicines' });
  }
});

// Mark as taken
router.post('/mark-taken', async (req, res) => {
  const { id } = req.body;

  try {
    await Medicine.findByIdAndUpdate(id, { taken: true });
    res.json({ msg: 'Marked as taken' });
  } catch (error) {
    res.status(500).json({ msg: 'Failed to update status' });
  }
});

// Delete medicine
router.delete('/:id', async (req, res) => {
  try {
    await Medicine.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Deleted' });
  } catch (error) {
    res.status(500).json({ msg: 'Failed to delete' });
  }
});

module.exports = router;
