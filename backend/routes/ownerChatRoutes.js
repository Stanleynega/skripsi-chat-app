const express = require('express');
const router = express.Router();
const ownerChatController = require('../controllers/ownerChatController');


// Owner kirim pesan
router.post("/message", ownerChatController.sendMessageAsOwner);

// Ambil semua pesan untuk companyId tertentu
router.get("/history", ownerChatController.getMessagesByCompany);


module.exports = router;
