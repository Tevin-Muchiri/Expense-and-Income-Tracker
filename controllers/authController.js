const bcrypt = require("bcryptjs");
const db = require("../config/db");

// Sign Up
exports.signup = async (req, res) => {
  try {
    const { fullname, email, password } = req.body;

    // Validate input
    if (!fullname || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // Check if user already exists
    const [existingUsers] = await db.query(
      "SELECT id FROM users WHERE email = ?",
      [email]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Email already registered",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user
    const [result] = await db.query(
      "INSERT INTO users (fullname, email, password) VALUES (?, ?, ?)",
      [fullname, email, hashedPassword]
    );

    // Create session
    req.session.userId = result.insertId;
    req.session.userEmail = email;
    req.session.userName = fullname;

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      user: {
        id: result.insertId,
        fullname,
        email,
      },
    });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during signup",
    });
  }
};

// Sign In
exports.signin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // Find user
    const [users] = await db.query(
      "SELECT id, fullname, email, password FROM users WHERE email = ?",
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const user = users[0];

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Create session
    req.session.userId = user.id;
    req.session.userEmail = user.email;
    req.session.userName = user.fullname;

    res.json({
      success: true,
      message: "Signed in successfully",
      user: {
        id: user.id,
        fullname: user.fullname,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Signin error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during signin",
    });
  }
};

// Sign Out
exports.signout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: "Error signing out",
      });
    }
    res.json({
      success: true,
      message: "Signed out successfully",
    });
  });
};

// Check Auth Status
exports.checkAuth = (req, res) => {
  if (req.session.userId) {
    res.json({
      authenticated: true,
      user: {
        id: req.session.userId,
        fullname: req.session.userName,
        email: req.session.userEmail,
      },
    });
  } else {
    res.json({ authenticated: false });
  }
};

// Update Profile
exports.updateProfile = async (req, res) => {
  try {
    const userId = req.session.userId;
    const { fullname, email, currentPassword, newPassword } = req.body;

    // Validate input
    if (!fullname || !email || !currentPassword) {
      return res.status(400).json({
        success: false,
        message: "Full name, email, and current password are required",
      });
    }

    // Get current user data
    const [users] = await db.query(
      "SELECT id, fullname, email, password FROM users WHERE id = ?",
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const user = users[0];

    // Verify current password
    const isValidPassword = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    // Check if email is already taken by another user
    if (email !== user.email) {
      const [existingUsers] = await db.query(
        "SELECT id FROM users WHERE email = ? AND id != ?",
        [email, userId]
      );

      if (existingUsers.length > 0) {
        return res.status(400).json({
          success: false,
          message: "Email already in use by another account",
        });
      }
    }

    // Update profile
    let updateQuery = "UPDATE users SET fullname = ?, email = ?";
    let updateParams = [fullname, email];

    // If new password provided, hash and update it
    if (newPassword) {
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      updateQuery += ", password = ?";
      updateParams.push(hashedPassword);
    }

    updateQuery += " WHERE id = ?";
    updateParams.push(userId);

    await db.query(updateQuery, updateParams);

    // Update session data
    req.session.userName = fullname;
    req.session.userEmail = email;

    res.json({
      success: true,
      message: "Profile updated successfully",
      user: {
        id: userId,
        fullname,
        email,
      },
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during profile update",
    });
  }
};
