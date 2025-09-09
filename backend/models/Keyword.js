// backend/models/Keyword.js
const mongoose = require("mongoose");

const keywordSchema = new mongoose.Schema({
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Owner", // relasi ke perusahaan
    required: true,
  },
  keyword: {
    type: String,
    required: true,
    trim: true,
  },
  response: {
    type: String,
    required: true,
    trim: true,
  },
});

module.exports = mongoose.model("Keyword", keywordSchema);
