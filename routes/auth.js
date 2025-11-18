const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");

// Auth routes
router.post("/signup", authController.signup);
router.post("/signin", authController.signin);
router.post("/signout", authController.signout);
router.get("/check", authController.checkAuth);
router.put("/profile", authController.updateProfile);

module.exports = router;
