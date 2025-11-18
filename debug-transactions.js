// Debug script to check transactions
const db = require("./config/db");

async function checkTransactions() {
  try {
    console.log("Checking database connection...");

    // Check all users
    const [users] = await db.query("SELECT id, fullname, email FROM users");
    console.log("\n=== USERS ===");
    console.log(users);

    // Check all transactions
    const [transactions] = await db.query("SELECT * FROM transactions");
    console.log("\n=== ALL TRANSACTIONS ===");
    console.log(transactions);

    // Check transactions by user
    if (users.length > 0) {
      for (const user of users) {
        const [userTransactions] = await db.query(
          "SELECT * FROM transactions WHERE user_id = ?",
          [user.id]
        );
        console.log(
          `\n=== TRANSACTIONS FOR ${user.fullname} (ID: ${user.id}) ===`
        );
        console.log(userTransactions);
      }
    }

    process.exit(0);
  } catch (error) {
    console.error("Error:", error);
    process.exit(1);
  }
}

checkTransactions();
