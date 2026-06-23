const express = require('express');
const accountController = require('../controllers/accountController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.post('/open', accountController.openAccount);
router.get('/', accountController.getAccounts);
router.post('/deposit', accountController.deposit);
router.post('/withdraw', accountController.withdraw);
router.post('/transfer', accountController.transfer);

module.exports = router;
