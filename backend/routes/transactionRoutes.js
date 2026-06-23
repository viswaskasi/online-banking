const express = require('express');
const transactionController = require('../controllers/transactionController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/history', transactionController.getTransactionHistory);

module.exports = router;
