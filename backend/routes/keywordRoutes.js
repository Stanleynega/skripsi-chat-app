const express = require('express');
const router = express.Router();
const keywordController = require('../controllers/keywordController');

// CRUD keyword
router.post('/keywords', keywordController.addKeyword);
router.get('/keywords/:companyId', keywordController.getKeywordsByCompany);
router.put('/keywords/:id', keywordController.updateKeyword);
router.delete('/keywords/:id', keywordController.deleteKeyword);

module.exports = router;
