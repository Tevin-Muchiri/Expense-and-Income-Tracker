const db = require("../config/db");

// Get all transactions for logged-in user
exports.getAllTransactions = async (req, res) => {
  try {
    const userId = req.session.userId;
    console.log("Fetching transactions for user ID:", userId);

    const [transactions] = await db.query(
      "SELECT * FROM transactions WHERE user_id = ? ORDER BY date DESC",
      [userId]
    );

    console.log("Found transactions:", transactions.length);
    console.log("Transactions:", transactions);

    res.json({
      success: true,
      transactions,
    });
  } catch (error) {
    console.error("Error fetching transactions:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching transactions",
    });
  }
};

// Create new transaction
exports.createTransaction = async (req, res) => {
  try {
    const userId = req.session.userId;
    const { type, amount, description, category } = req.body;

    // Validate input
    if (!type || !amount || !description || !category) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Amount must be greater than 0",
      });
    }

    if (type !== "income" && type !== "expense") {
      return res.status(400).json({
        success: false,
        message: "Type must be either income or expense",
      });
    }

    // Insert transaction
    const [result] = await db.query(
      "INSERT INTO transactions (user_id, type, amount, description, category) VALUES (?, ?, ?, ?, ?)",
      [userId, type, amount, description, category]
    );

    res.status(201).json({
      success: true,
      message: "Transaction created successfully",
      transaction: {
        id: result.insertId,
        user_id: userId,
        type,
        amount,
        description,
        category,
      },
    });
  } catch (error) {
    console.error("Error creating transaction:", error);
    res.status(500).json({
      success: false,
      message: "Error creating transaction",
    });
  }
};

// Update transaction
exports.updateTransaction = async (req, res) => {
  try {
    const userId = req.session.userId;
    const transactionId = req.params.id;
    const { type, amount, description, category } = req.body;

    // Validate input
    if (!type || !amount || !description || !category) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Amount must be greater than 0",
      });
    }

    if (type !== "income" && type !== "expense") {
      return res.status(400).json({
        success: false,
        message: "Type must be either income or expense",
      });
    }

    // Check if transaction belongs to user
    const [transactions] = await db.query(
      "SELECT id FROM transactions WHERE id = ? AND user_id = ?",
      [transactionId, userId]
    );

    if (transactions.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    // Update transaction
    await db.query(
      "UPDATE transactions SET type = ?, amount = ?, description = ?, category = ? WHERE id = ?",
      [type, amount, description, category, transactionId]
    );

    res.json({
      success: true,
      message: "Transaction updated successfully",
    });
  } catch (error) {
    console.error("Error updating transaction:", error);
    res.status(500).json({
      success: false,
      message: "Error updating transaction",
    });
  }
};

// Delete transaction
exports.deleteTransaction = async (req, res) => {
  try {
    const userId = req.session.userId;
    const transactionId = req.params.id;

    // Check if transaction belongs to user
    const [transactions] = await db.query(
      "SELECT id FROM transactions WHERE id = ? AND user_id = ?",
      [transactionId, userId]
    );

    if (transactions.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    // Delete transaction
    await db.query("DELETE FROM transactions WHERE id = ?", [transactionId]);

    res.json({
      success: true,
      message: "Transaction deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting transaction:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting transaction",
    });
  }
};

// Get balance
exports.getBalance = async (req, res) => {
  try {
    const userId = req.session.userId;

    // Get total income
    const [incomeResult] = await db.query(
      'SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE user_id = ? AND type = "income"',
      [userId]
    );

    // Get total expenses
    const [expenseResult] = await db.query(
      'SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE user_id = ? AND type = "expense"',
      [userId]
    );

    const totalIncome = parseFloat(incomeResult[0].total);
    const totalExpenses = parseFloat(expenseResult[0].total);
    const balance = totalIncome - totalExpenses;

    res.json({
      success: true,
      totalIncome,
      totalExpenses,
      balance,
    });
  } catch (error) {
    console.error("Error calculating balance:", error);
    res.status(500).json({
      success: false,
      message: "Error calculating balance",
    });
  }
};
