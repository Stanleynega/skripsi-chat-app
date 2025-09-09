const express = require('express');
const router = express.Router();
const User = require('../models/User');

// daftar perusahaan terdaftar (owner)
router.get('/', async (req, res) => {
  try {
    const companies = await User.find({ role: 'owner' }).select('_id name email');
    res.json({ data: companies });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
