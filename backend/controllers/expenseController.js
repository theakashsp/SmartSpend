const mongoose = require("mongoose");
const Expense = require("../models/Expense");

const ALLOWED_TYPES = ["income", "expense"];

const addExpense = async (req, res) => {
  try {
    const { title, amount, category, type, date } = req.body;
    const parsedAmount = Number(amount);

    if (!title?.trim() || !category?.trim() || !ALLOWED_TYPES.includes(type)) {
      return res.status(400).json({
        message: "Title, category, and valid type (income or expense) are required",
      });
    }

    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({
        message: "Amount must be a positive number",
      });
    }

    const expenseData = {
      user: req.user.id,
      title: title.trim(),
      amount: parsedAmount,
      category: category.trim(),
      type,
    };

    if (date) {
      expenseData.date = date;
    }

    const expense = await Expense.create(expenseData);
    return res.status(201).json(expense);
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

const getExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find({
      user: req.user.id,
    }).sort({ date: -1, createdAt: -1 });

    return res.status(200).json(expenses);
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

const updateExpense = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid expense ID",
      });
    }

    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({
        message: "Expense not found",
      });
    }

    if (expense.user.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Not authorized",
      });
    }

    const updates = {};
    const { title, amount, category, type, date } = req.body;

    if (title !== undefined) {
      if (!String(title).trim()) {
        return res.status(400).json({ message: "Title cannot be empty" });
      }
      updates.title = String(title).trim();
    }

    if (category !== undefined) {
      if (!String(category).trim()) {
        return res.status(400).json({ message: "Category cannot be empty" });
      }
      updates.category = String(category).trim();
    }

    if (type !== undefined) {
      if (!ALLOWED_TYPES.includes(type)) {
        return res.status(400).json({
          message: "Type must be either income or expense",
        });
      }
      updates.type = type;
    }

    if (amount !== undefined) {
      const parsedAmount = Number(amount);
      if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
        return res.status(400).json({
          message: "Amount must be a positive number",
        });
      }
      updates.amount = parsedAmount;
    }

    if (date !== undefined) {
      updates.date = date;
    }

    const updatedExpense = await Expense.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    return res.status(200).json(updatedExpense);
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

const deleteExpense = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid expense ID",
      });
    }

    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({
        message: "Expense not found",
      });
    }

    if (expense.user.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Not authorized",
      });
    }

    await Expense.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      message: "Expense deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  addExpense,
  getExpenses,
  updateExpense,
  deleteExpense,
};
