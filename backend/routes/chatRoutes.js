const express = require("express");
const router = express.Router();
const chatController = require("../controllers/chatController");

// customer kirim pesan global (tanpa sessionId)
router.post("/customer/message", chatController.sendCustomerMessage);

// customer ambil riwayat global
router.get("/customer/history", chatController.getCustomerHistory);

module.exports = router;
