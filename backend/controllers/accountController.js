const Account = require('../models/Account');
const Transaction = require('../models/Transaction');
const AppError = require('../utils/appError');

// Open a new account (savings or checking)
exports.openAccount = async (req, res, next) => {
  try {
    const { accountType } = req.body;

    if (!accountType || !['savings', 'checking'].includes(accountType)) {
      return next(new AppError('Please provide a valid account type (savings or checking)', 400));
    }

    const accountNumber = Math.floor(1000000000 + Math.random() * 9000000000).toString(); // 10 digit number

    const newAccount = await Account.create({
      user: req.user.id,
      accountNumber,
      accountType,
      balance: 0,
    });

    res.status(201).json({
      status: 'success',
      data: {
        account: newAccount,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get all accounts of the logged-in user
exports.getAccounts = async (req, res, next) => {
  try {
    const accounts = await Account.find({ user: req.user.id });

    res.status(200).json({
      status: 'success',
      results: accounts.length,
      data: {
        accounts,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Deposit money
exports.deposit = async (req, res, next) => {
  try {
    const { accountNumber, amount, description } = req.body;

    if (!accountNumber || !amount || amount <= 0) {
      return next(new AppError('Please provide a valid accountNumber and positive amount', 400));
    }

    const account = await Account.findOne({ accountNumber, user: req.user.id });
    if (!account) {
      return next(new AppError('Account not found or does not belong to you', 404));
    }

    account.balance += Number(amount);
    await account.save();

    const transaction = await Transaction.create({
      receiverAccount: account._id,
      type: 'deposit',
      amount: Number(amount),
      description: description || 'Deposit',
    });

    res.status(200).json({
      status: 'success',
      data: {
        account,
        transaction,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Withdraw money
exports.withdraw = async (req, res, next) => {
  try {
    const { accountNumber, amount, description } = req.body;

    if (!accountNumber || !amount || amount <= 0) {
      return next(new AppError('Please provide a valid accountNumber and positive amount', 400));
    }

    const account = await Account.findOne({ accountNumber, user: req.user.id });
    if (!account) {
      return next(new AppError('Account not found or does not belong to you', 404));
    }

    if (account.balance < amount) {
      return next(new AppError('Insufficient funds', 400));
    }

    account.balance -= Number(amount);
    await account.save();

    const transaction = await Transaction.create({
      senderAccount: account._id,
      type: 'withdraw',
      amount: Number(amount),
      description: description || 'Withdrawal',
    });

    res.status(200).json({
      status: 'success',
      data: {
        account,
        transaction,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Transfer money
exports.transfer = async (req, res, next) => {
  try {
    const { senderAccountNumber, receiverAccountNumber, amount, description } = req.body;

    if (!senderAccountNumber || !receiverAccountNumber || !amount || amount <= 0) {
      return next(new AppError('Please provide senderAccountNumber, receiverAccountNumber, and a positive amount', 400));
    }

    if (senderAccountNumber === receiverAccountNumber) {
      return next(new AppError('Sender and receiver accounts cannot be the same', 400));
    }

    const senderAccount = await Account.findOne({ accountNumber: senderAccountNumber, user: req.user.id });
    if (!senderAccount) {
      return next(new AppError('Sender account not found or does not belong to you', 404));
    }

    const receiverAccount = await Account.findOne({ accountNumber: receiverAccountNumber });
    if (!receiverAccount) {
      return next(new AppError('Receiver account not found', 404));
    }

    if (senderAccount.balance < amount) {
      return next(new AppError('Insufficient funds for transfer', 400));
    }

    senderAccount.balance -= Number(amount);
    receiverAccount.balance += Number(amount);

    await senderAccount.save();
    await receiverAccount.save();

    const transaction = await Transaction.create({
      senderAccount: senderAccount._id,
      receiverAccount: receiverAccount._id,
      type: 'transfer',
      amount: Number(amount),
      description: description || `Transfer to ${receiverAccountNumber}`,
    });

    res.status(200).json({
      status: 'success',
      data: {
        senderAccount,
        transaction,
      },
    });
  } catch (error) {
    next(error);
  }
};
