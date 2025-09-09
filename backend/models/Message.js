const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    senderRole: { type: String, enum: ['customer', 'owner'], required: true },
    text: { type: String, required: true }
  },
  { timestamps: true }
);

messageSchema.index({ companyId: 1, createdAt: 1 });

module.exports = mongoose.model('Message', messageSchema);
