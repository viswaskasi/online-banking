const Account = require('../models/Account');
const Transaction = require('../models/Transaction');

exports.getTransactionHistory = async (req, res, next) => {
  try {
    const accounts = await Account.find({ user: req.user.id });
    const accountIds = accounts.map(acc => acc._id);

    const transactions = await Transaction.find({
      $or: [
        { senderAccount: { $in: accountIds } },
        { receiverAccount: { $in: accountIds } }
      ]
    })
      .populate('senderAccount', 'accountNumber accountType')
      .populate('receiverAccount', 'accountNumber accountType')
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
