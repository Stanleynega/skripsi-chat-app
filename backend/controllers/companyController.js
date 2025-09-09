const User = require('../models/User'); 

exports.getCompanies = async (req, res) => {
  try {
    // Ambil semua user dengan role "owner"
    const companies = await User.find({ role: 'owner' }).select('_id name email');

    if (!companies || companies.length === 0) {
      return res.json({ status: 'empty', message: 'No companies yet', data: [] });
    }

    res.json({ status: 'ok', data: companies });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};
