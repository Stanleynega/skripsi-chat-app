// controllers/chatController.js
const mongoose = require("mongoose");
const Message = require("../models/Message");
const User = require("../models/User");
const Keyword = require("../models/Keyword");

// === Customer kirim pesan (tanpa login) ===
// === Customer kirim pesan (tanpa login) ===
exports.sendCustomerMessage = async (req, res) => {
  try {
    const { companyId, text } = req.body;

    if (!companyId || !text) {
      return res.status(400).json({ message: "companyId dan text wajib diisi" });
    }

    // ambil company + autoReplyTemplate
    const company = await User.findById(companyId).select("_id role autoReplyTemplate");
    if (!company || company.role !== "owner") {
      return res.status(404).json({ message: "Perusahaan tidak ditemukan" });
    }

    // simpan pesan customer
    const customerMsg = await Message.create({
      companyId,
      senderRole: "customer",
      text: text.trim(),
    });

    // kirim realtime pesan customer (kalau socket aktif)
    if (req.io) {
      req.io.to(String(companyId)).emit("new-message", {
        _id: customerMsg._id,
        companyId: customerMsg.companyId,
        senderRole: customerMsg.senderRole,
        text: customerMsg.text,
        createdAt: customerMsg.createdAt,
      });
    }

    // cek apakah ada keyword cocok
    const q = text.trim();
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); // escape regex
    const keywordDoc = await Keyword.findOne({
      companyId: new mongoose.Types.ObjectId(companyId),
      keyword: { $regex: `^${escaped}$`, $options: "i" }, // case-insensitive
    });

    let autoMsg = null;

    if (keywordDoc) {
      // balasan keyword
      autoMsg = await Message.create({
        companyId,
        senderRole: "owner",
        text: keywordDoc.response,
      });
    } else if (company.autoReplyTemplate) {
      // ✅ cek cooldown di sini
      const lastAutoReply = await Message.findOne({
        companyId,
        senderRole: "owner",
        text: company.autoReplyTemplate,
      }).sort({ createdAt: -1 });

      const now = new Date();
      const oneHour = 60 * 60 * 1000;

      if (!lastAutoReply || (now - lastAutoReply.createdAt) > oneHour) {
        autoMsg = await Message.create({
          companyId,
          senderRole: "owner",
          text: company.autoReplyTemplate,
        });
      }
    }

    // kalau ada auto-reply, kirim juga realtime
    if (autoMsg && req.io) {
      req.io.to(String(companyId)).emit("new-message", {
        _id: autoMsg._id,
        companyId: autoMsg.companyId,
        senderRole: autoMsg.senderRole,
        text: autoMsg.text,
        createdAt: autoMsg.createdAt,
      });
    }

    // balikin hasil ke frontend (supaya tanpa socket pun bisa jalan)
    return res.status(201).json({
      message: "OK",
      data: {
        customer: customerMsg,
        autoReply: autoMsg,
      },
    });
  } catch (err) {
    console.error("Error sendCustomerMessage:", err);
    return res.status(500).json({ message: err.message });
  }
};

// === Ambil riwayat chat customer ↔ perusahaan ===
exports.getCustomerHistory = async (req, res) => {
  try {
    const { companyId } = req.query;

    if (!companyId) {
      return res.status(400).json({ message: "companyId wajib" });
    }

    const history = await Message.find({ companyId }).sort({ createdAt: 1 });
    return res.json({ data: history });
  } catch (err) {
    console.error("Error getCustomerHistory:", err);
    return res.status(500).json({ message: err.message });
  }
};
