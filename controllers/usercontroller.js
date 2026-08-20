const User = require('../models/users');
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const validRoles = ['superadmin', 'storekeeper', 'salesperson'];

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  gender: user.gender,
  phone: user.phone,
  role: user.role,
  hasAdminAccess: user.hasAdminAccess
});

// Create a user
exports.createUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      gender,
      phone,
    } = req.body;
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : email;

    // Check if all required fields are provided
    if (!name || !normalizedEmail || !password || !gender || !phone) {
      return res.status(400).json({
        message: "Please provide all required fields"
      });
    }

    // Check if email already exists
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already exists"
      });
    }

    // Check if phone number already exists
    const existingPhone = await User.findOne({ phone });

    if (existingPhone) {
      return res.status(400).json({
        message: "Phone number already exists"
      });
    }

    // Encrypt password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      gender,
      phone,
      // Public registrations must never be allowed to select a privileged role.
      role: 'salesperson',
      hasAdminAccess: false
    });

    res.status(201).json({
      message: "User created successfully",
      user: publicUser(user)
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};

// Create a staff account. This controller is only exposed through a
// superadmin-protected route (see Routes/userroutes.js).
exports.createStaffUser = async (req, res) => {
  try {
    const { name, email, password, gender, phone, role = 'salesperson' } = req.body;
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : email;

    if (!name || !normalizedEmail || !password || !gender || !phone) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    if (!validRoles.includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const [existingUser, existingPhone] = await Promise.all([
      User.findOne({ email: normalizedEmail }),
      User.findOne({ phone })
    ]);

    if (existingUser) {
      return res.status(400).json({ message: 'Email already exists' });
    }
    if (existingPhone) {
      return res.status(400).json({ message: 'Phone number already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, await bcrypt.genSalt(10));
    const user = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      gender,
      phone,
      role,
      hasAdminAccess: role === 'superadmin'
    });

    res.status(201).json({ message: 'Staff user created successfully', user: publicUser(user) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Create the first superadmin. It is unavailable after one exists and requires
// a secret configured only on the server in SUPERADMIN_SETUP_KEY.
exports.bootstrapSuperadmin = async (req, res) => {
  try {
    const { name, email, password, gender, phone, setupKey } = req.body;
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : email;

    if (!process.env.SUPERADMIN_SETUP_KEY || setupKey !== process.env.SUPERADMIN_SETUP_KEY) {
      return res.status(403).json({ message: 'Invalid superadmin setup key' });
    }

    if (!name || !normalizedEmail || !password || !gender || !phone) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    if (await User.exists({ role: 'superadmin' })) {
      return res.status(403).json({ message: 'A superadmin account already exists' });
    }

    const [existingUser, existingPhone] = await Promise.all([
      User.findOne({ email: normalizedEmail }),
      User.findOne({ phone })
    ]);
    if (existingUser) {
      return res.status(400).json({ message: 'Email already exists' });
    }
    if (existingPhone) {
      return res.status(400).json({ message: 'Phone number already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, await bcrypt.genSalt(10));
    const user = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      gender,
      phone,
      role: 'superadmin',
      hasAdminAccess: true
    });

    res.status(201).json({ message: 'Superadmin created successfully', user: publicUser(user) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};


// Login user
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : email;

    // Check if email and password are provided
    if (!normalizedEmail || !password) {
      return res.status(400).json({
        message: "Please provide email and password"
      });
    }

    // Check if user exists
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    // Check if password is correct
    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid password"
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || "1h"
      }
    );

    res.status(200).json({
      message: "Login successful",
      token,role:user.role
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Error logging in",
      error: error.message
    });
  }
};
