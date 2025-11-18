const express = require("express");
const router = express.Router();
const transactionController = require("../controllers/transactionController");
const { requireAuth } = require("../middleware/auth");

// All transaction routes require authentication
router.use(requireAuth);

// Transaction routes
router.get("/", transactionController.getAllTransactions);
router.post("/", transactionController.createTransaction);
router.delete("/:id", transactionController.deleteTransaction);
router.get("/balance", transactionController.getBalance);

module.exports = router;
