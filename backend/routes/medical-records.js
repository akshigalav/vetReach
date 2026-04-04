const express = require('express');
const MedicalRecord = require('../models/MedicalRecord');
const router = express.Router();

// Add a new medical record
router.post('/', async (req, res) => {
  try {
    const { petId, vetId, type, title, description, date, attachments } = req.body;
    const record = new MedicalRecord({ petId, vetId, type, title, description, date, attachments });
    await record.save();
    res.status(201).json(record);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all medical records for a specific pet
router.get('/pet/:petId', async (req, res) => {
  try {
    const records = await MedicalRecord.find({ petId: req.params.petId })
      .populate('vetId', 'name email specialization')
      .sort({ date: -1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete a medical record
router.delete('/:id', async (req, res) => {
  try {
    await MedicalRecord.findByIdAndDelete(req.params.id);
    res.json({ message: 'Record removed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
