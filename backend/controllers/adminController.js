const User = require('../models/User');
const Transaction = require('../models/Transaction');

exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });

    res.status(200).json({
      status: 'success',
      results: users.length,
      data: {
        users
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllTransactions = async (req, res, next) => {
  try {
    const transactions = await Transaction.find()
      .populate({
        path: 'senderAccount',
        select: 'accountNumber accountType',
        populate: { path: 'user', select: 'name email' }
      })
      .populate({
        path: 'receiverAccount',
        select: 'accountNumber accountType',
        populate: { path: 'user', select: 'name email' }
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      status: 'success',
      results: transactions.length,
      data: {
        transactions
      }
    });
  } catch (error) {
    next(error);
  }
};
