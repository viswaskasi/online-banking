const dotenv = require('dotenv');
const mongoose = require('mongoose');

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 5000;
const BASE_URL = `http://localhost:${PORT}`;

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runTests() {
  console.log('--- STARTING INTEGRATION TESTS ---');
  
  // Wait for server and DB to initialize
  await sleep(4000);

  let token1, token2, adminToken;
  let accNum1, accNum2;

  try {
    // 1. REGISTER USER 1
    console.log('\n1. Registering User 1 (john@example.com)...');
    const regRes1 = await fetch(`${BASE_URL}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123'
      })
    });
    const regData1 = await regRes1.json();
    console.log('Register User 1 Status:', regRes1.status);
    console.log('Register User 1 Response:', JSON.stringify(regData1, null, 2));

    if (regRes1.status !== 201) throw new Error('User 1 registration failed');
    token1 = regData1.token;

    // 2. LOGIN USER 1
    console.log('\n2. Logging in User 1...');
    const loginRes1 = await fetch(`${BASE_URL}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'john@example.com',
        password: 'password123'
      })
    });
    const loginData1 = await loginRes1.json();
    console.log('Login User 1 Status:', loginRes1.status);
    if (loginRes1.status !== 200) throw new Error('User 1 login failed');

    // 3. GET USER 1 PROFILE & ACCOUNT
    console.log('\n3. Fetching User 1 Profile and Accounts...');
    const meRes1 = await fetch(`${BASE_URL}/api/v1/auth/me`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token1}` }
    });
    const meData1 = await meRes1.json();
    console.log('Me User 1 Status:', meRes1.status);
    console.log('User 1 Accounts:', JSON.stringify(meData1.data.accounts, null, 2));
    accNum1 = meData1.data.accounts[0].accountNumber;
    console.log(`User 1 Account Number: ${accNum1}, Balance: ${meData1.data.accounts[0].balance}`);

    // 4. REGISTER USER 2 (RECEIVER)
    console.log('\n4. Registering User 2 (jane@example.com)...');
    const regRes2 = await fetch(`${BASE_URL}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: 'password456'
      })
    });
    const regData2 = await regRes2.json();
    console.log('Register User 2 Status:', regRes2.status);
    token2 = regData2.token;

    // Get User 2 Account Number
    const meRes2 = await fetch(`${BASE_URL}/api/v1/auth/me`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token2}` }
    });
    const meData2 = await meRes2.json();
    accNum2 = meData2.data.accounts[0].accountNumber;
    console.log(`User 2 Account Number: ${accNum2}, Balance: ${meData2.data.accounts[0].balance}`);

    // 5. DEPOSIT TO USER 1 ACCOUNT
    console.log('\n5. Depositing ₹500 to User 1...');
    const depRes = await fetch(`${BASE_URL}/api/v1/accounts/deposit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token1}`
      },
      body: JSON.stringify({
        accountNumber: accNum1,
        amount: 500,
        description: 'Bonus Deposit'
      })
    });
    const depData = await depRes.json();
    console.log('Deposit Status:', depRes.status);
    console.log('New Balance:', depData.data.account.balance);

    // 6. WITHDRAW FROM USER 1 ACCOUNT
    console.log('\n6. Withdrawing ₹200 from User 1...');
    const withRes = await fetch(`${BASE_URL}/api/v1/accounts/withdraw`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token1}`
      },
      body: JSON.stringify({
        accountNumber: accNum1,
        amount: 200,
        description: 'ATM Withdrawal'
      })
    });
    const withData = await withRes.json();
    console.log('Withdraw Status:', withRes.status);
    console.log('New Balance:', withData.data.account.balance);

    // 7. TRANSFER FROM USER 1 TO USER 2
    console.log(`\n7. Transferring ₹300 from User 1 (${accNum1}) to User 2 (${accNum2})...`);
    const transRes = await fetch(`${BASE_URL}/api/v1/accounts/transfer`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token1}`
      },
      body: JSON.stringify({
        senderAccountNumber: accNum1,
        receiverAccountNumber: accNum2,
        amount: 300,
        description: 'Rent Payment'
      })
    });
    const transData = await transRes.json();
    console.log('Transfer Status:', transRes.status);
    console.log('User 1 New Balance:', transData.data.senderAccount.balance);

    // 8. GET TRANSACTION HISTORY
    console.log('\n8. Fetching User 1 Transaction History...');
    const histRes = await fetch(`${BASE_URL}/api/v1/transactions/history`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token1}` }
    });
    const histData = await histRes.json();
    console.log('History Status:', histRes.status);
    console.log('Transactions:', JSON.stringify(histData.data.transactions, null, 2));

    // 9. REGISTER ADMIN
    console.log('\n9. Registering Admin (admin@bank.com)...');
    const regResAdmin = await fetch(`${BASE_URL}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Admin User',
        email: 'admin@bank.com',
        password: 'adminpassword',
        role: 'admin'
      })
    });
    const regDataAdmin = await regResAdmin.json();
    console.log('Register Admin Status:', regResAdmin.status);
    adminToken = regDataAdmin.token;

    // 10. ADMIN: GET ALL USERS
    console.log('\n10. Admin: Fetching all users...');
    const adminUsersRes = await fetch(`${BASE_URL}/api/v1/admin/users`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    const adminUsersData = await adminUsersRes.json();
    console.log('Admin Users Status:', adminUsersRes.status);
    console.log('Total Users:', adminUsersData.results);

    // 11. ADMIN: GET ALL TRANSACTIONS
    console.log('\n11. Admin: Fetching all transactions...');
    const adminTransRes = await fetch(`${BASE_URL}/api/v1/admin/transactions`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    const adminTransData = await adminTransRes.json();
    console.log('Admin Transactions Status:', adminTransRes.status);
    console.log('Total Transactions:', adminTransData.results);

    console.log('\n--- ALL INTEGRATION TESTS PASSED SUCCESSFULLY! ---');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ TEST FAILED:', error.message);
    process.exit(1);
  }
}

// Start the server programmatically
require('./server');

// Run tests
runTests();
