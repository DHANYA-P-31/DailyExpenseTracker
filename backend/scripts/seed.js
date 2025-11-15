require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const Transaction = require('../src/models/Transaction');

(async () => {
  try {
    await connectDB();
    // Clear existing demo data
    const email = 'admin@gmail.com';
    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({ name: 'Admin', email, password: 'Admin@123' });
      console.log('Created default user');
    } else {
      console.log('Default user already exists');
    }

    // Remove existing transactions of this user
    await Transaction.deleteMany({ user: user._id });

    const now = new Date();
    const sample = [
      { type: 'income', date: now, category: 'Salary', amount: 5000, description: 'Monthly salary', transactionWithType: 'BankAccount' },
      { type: 'expense', date: now, category: 'Food', amount: 25, description: 'Lunch', transactionWithType: 'Cash' },
      { type: 'expense', date: now, category: 'Travel', amount: 10, description: 'Bus fare', transactionWithType: 'Cash' },
      { type: 'lend', date: now, amount: 50, reason: 'Loan to friend', transactionWithName: 'John' },
      { type: 'borrow', date: now, amount: 30, reason: 'From friend', transactionWithName: 'Alice' },
    ];

    const docs = sample.map((s) => ({ ...s, user: user._id }));
    await Transaction.insertMany(docs);
    console.log('Inserted sample transactions');
  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
})();
