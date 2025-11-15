const Transaction = require('../models/Transaction');

exports.createTransaction = async (req, res) => {
  try {
    let { type, date, category, amount, reason, description, transactionWithType, transactionWithName } = req.body;

    // prefer description field
    if (!description && reason) description = reason;

    // Validate per type
    if (type === 'expense' || type === 'income') {
      if (!category) return res.status(400).json({ message: 'Category is required for income/expense' });
    } else {
      // lend/borrow should not have category
      category = undefined;
    }

    const tx = await Transaction.create({
      user: req.user,
      type,
      date,
      category,
      amount,
      description,
      reason,
      transactionWithType,
      transactionWithName,
    });
    res.status(201).json(tx);
  } catch (err) {
    res.status(400).json({ message: 'Could not create transaction', error: err.message });
  }
};

exports.getTransactions = async (req, res) => {
  try {
    const { startDate, endDate, category, type } = req.query;
    const filter = { user: req.user };
    if (type) filter.type = type;
    if (category) filter.category = category;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }
    const txs = await Transaction.find(filter).sort({ date: -1, createdAt: -1 });
    res.json(txs);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching transactions', error: err.message });
  }
};

exports.getSummary = async (req, res) => {
  try {
    const user = req.user;
    const mongoose = require('mongoose');
  const userId = new mongoose.Types.ObjectId(user);
    const pipeline = [
      { $match: { user: userId } },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
        },
      },
    ];
    const data = await Transaction.aggregate(pipeline);
    const summary = { income: 0, expense: 0, lend: 0, borrow: 0 };
    data.forEach((d) => (summary[d._id] = d.total));
    const balance = summary.income + summary.borrow - (summary.expense + summary.lend);
    res.json({ ...summary, balance });
  } catch (err) {
    res.status(500).json({ message: 'Error computing summary', error: err.message });
  }
};

exports.updateTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const tx = await Transaction.findOneAndUpdate({ _id: id, user: req.user }, req.body, { new: true });
    if (!tx) return res.status(404).json({ message: 'Transaction not found' });
    res.json(tx);
  } catch (err) {
    res.status(400).json({ message: 'Could not update transaction', error: err.message });
  }
};

exports.deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const tx = await Transaction.findOneAndDelete({ _id: id, user: req.user });
    if (!tx) return res.status(404).json({ message: 'Transaction not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(400).json({ message: 'Could not delete transaction', error: err.message });
  }
};
