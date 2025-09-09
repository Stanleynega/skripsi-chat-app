const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const User = require("../models/User"); // model User perusahaan
const authMiddleware = require("../middleware/authMiddleware"); // biar hanya owner yang login bisa update

// PUT /api/owner/account/update
router.put("/update", authMiddleware, async (req, res) => {
  try {
    const ownerId = req.user.id; // ambil dari token JWT
    const { name, email, password, address, autoReplyTemplate } = req.body;

    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (address) updateData.address = address;
    if (autoReplyTemplate) updateData.autoReplyTemplate = autoReplyTemplate;

    if (password) {
      const salt = await bcrypt.genSalt(10);
      updateData.password = await bcrypt.hash(password, salt);
    }

    const updatedOwner = await User.findByIdAndUpdate(
      ownerId,
      { $set: updateData },
      { new: true } // biar return data terbaru
    ).select("-password"); // jangan tampilkan password

    res.json({ message: "Akun berhasil diperbarui", owner: updatedOwner });
  } catch (error) {
    console.error("Error update akun:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
