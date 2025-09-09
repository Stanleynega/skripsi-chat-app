const Message = require('../models/Message');

// Ambil semua pesan berdasarkan companyId
exports.getMessagesByCompany = async (req, res) => {
  try {
    const companyId = req.query.companyId; // ✅ pakai query, bukan params

    if (!companyId) {
      return res.status(400).json({ error: "companyId is required" });
    }

    const messages = await Message.find({ companyId })
      .sort({ createdAt: 1 }); // biar urut dari lama ke baru

    res.json(messages);
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
};


// Kirim pesan dari owner
// Kirim pesan dari owner
exports.sendMessageAsOwner = async (req, res) => {
  try {
    const { companyId, text } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    const message = new Message({
      companyId,
      senderRole: 'owner',
      text
    });

    await message.save();

    // ✅ kirim realtime ke semua client di room companyId
    if (req.io) {
      req.io.to(String(companyId)).emit("new-message", {
        _id: message._id,
        companyId: message.companyId,
        senderRole: message.senderRole,
        text: message.text,
        createdAt: message.createdAt,
      });
    }

    res.status(201).json(message);
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
};

