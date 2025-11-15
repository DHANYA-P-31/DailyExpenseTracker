const mongoose = require('mongoose');

const validTypes = ['expense', 'income', 'lend', 'borrow'];

const transactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: validTypes, required: true },
    date: { type: Date, required: true },
    // category is required for expense/income but optional for lend/borrow
    category: { type: String, trim: true },
    amount: { type: Number, required: true, min: 0 },
    // prefer description for clarity; keep reason for backward compatibility
    description: { type: String, trim: true },
    reason: { type: String, trim: true },
    // transactionWithType indicates whether funds moved via Cash or BankAccount
    transactionWithType: { type: String, enum: ['Cash', 'BankAccount', 'Other'] },
    // transactionWithName for lend/borrow counterparty
    transactionWithName: { type: String, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Transaction', transactionSchema);
