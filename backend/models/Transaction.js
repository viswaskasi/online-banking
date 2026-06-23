const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  senderAccount: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Account',
  },
  receiverAccount: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Account',
  },
  type: {
    type: String,
    required: true,
    enum: ['deposit', 'withdraw', 'transfer'],
  },
  amount: {
    type: Number,
    required: true,
    min: [0.01, 'Amount must be greater than 0'],
  },
  description: {
    type: String,
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Transaction', transactionSchema);
