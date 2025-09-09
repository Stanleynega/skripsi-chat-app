const User = require('../models/User');
const bcrypt = require('bcrypt');

// Update data akun owner (nama, email, alamat, auto-reply, password optional)
exports.updateOwnerAccount = async (req, res) => {
  try {
    console.log("REQ.USER:", req.user); // 👈 debug
    console.log("BODY:", req.body);     // 👈 debug

    const ownerId = req.user._id; // ambil dari JWT
    const { name, email, address, autoReplyTemplate, password } = req.body;

    const updateData = { name, email, address, autoReplyTemplate };

    if (password) {
      const salt = await bcrypt.genSalt(10);
      updateData.password = await bcrypt.hash(password, salt);
    }

    const updatedOwner = await User.findByIdAndUpdate(
      ownerId,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    if (!updatedOwner) {
      return res.status(404).json({ message: 'Akun tidak ditemukan' });
    }

    res.json({
      message: 'Akun berhasil diperbarui',
      owner: updatedOwner
    });
  } catch (error) {
    console.error("Update Owner ERROR:", error);
    res.status(500).json({ message: 'Terjadi kesalahan server', error: error.message });
  }
};
