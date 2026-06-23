const User = require('../models/User');
const Account = require('../models/Account');
const jwt = require('jsonwebtoken');
const AppError = require('../utils/appError');

const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'supersecretjwtkeythatisreallylongandsecure123!@#', {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });
};

const sendTokenResponse = (user, statusCode, res) => {
  const token = signToken(user._id);

  // Remove password from output
  user.password = undefined;

  res.status(statusCode).json({
    status: 'success',
    token,
    data: {
      user,
    },
  });
};

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(new AppError('Email already registered', 400));
    }

    // Create user
    const newUser = await User.create({
      name,
      email,
      password,
      role: role || 'user',
    });

    // Create a default savings account for the new user with a ₹1000 starter balance
    const accountNumber = Math.floor(1000000000 + Math.random() * 9000000000).toString(); // 10 digit number
    await Account.create({
      user: newUser._id,
      accountNumber,
      accountType: 'savings',
      balance: 1000.0,
    });

    sendTokenResponse(newUser, 201, res);
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new AppError('Please provide email and password', 400));
    }

    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      return next(new AppError('Incorrect email or password', 401));
    }

    sendTokenResponse(user, 200, res);
  } catch (error) {
    next(error);
  }
};

exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    const accounts = await Account.find({ user: req.user.id });

    res.status(200).json({
      status: 'success',
      data: {
        user,
        accounts,
      },
    });
  } catch (error) {
    next(error);
  }
};
