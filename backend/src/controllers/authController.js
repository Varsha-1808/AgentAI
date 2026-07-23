const asyncHandler = require('../utils/asyncHandler');
const generateToken = require('../utils/generateToken');
const dbService = require('../services/demoDatabaseService');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Profile = require('../models/Profile');

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (dbService.isDemoMode()) {
    const existingUser = dbService.demoStore.findOneByField('users', 'email', email.toLowerCase());
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = dbService.demoStore.create('users', {
      name,
      email: email.toLowerCase(),
      passwordHash,
      role: 'user',
      isActive: true,
      lastLogin: new Date().toISOString()
    });

    dbService.demoStore.create('profiles', {
      user: user._id,
      headline: '',
      profileCompletion: 10
    });

    const token = generateToken(user._id, user.role);
    const userResponse = { ...user };
    delete userResponse.passwordHash;

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: { user: userResponse, token }
    });
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(400).json({ success: false, message: 'User already exists' });
  }

  const user = await User.create({
    name,
    email,
    passwordHash: password, // Pre-save hook will hash it
    lastLogin: new Date()
  });

  await Profile.create({
    user: user._id,
    profileCompletion: 10
  });

  const token = generateToken(user._id, user.role);

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: { user, token }
  });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (dbService.isDemoMode()) {
    const user = dbService.demoStore.findOneByField('users', 'email', email.toLowerCase());
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    dbService.demoStore.update('users', user._id, { lastLogin: new Date().toISOString() });

    const token = generateToken(user._id, user.role);
    const userResponse = { ...user };
    delete userResponse.passwordHash;

    return res.json({
      success: true,
      message: 'Login successful',
      data: { user: userResponse, token }
    });
  }

  const user = await User.findOne({ email });
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  }

  user.lastLogin = new Date();
  await user.save();

  const token = generateToken(user._id, user.role);

  res.json({
    success: true,
    message: 'Login successful',
    data: { user, token }
  });
});

exports.getMe = asyncHandler(async (req, res) => {
  if (dbService.isDemoMode()) {
    const user = dbService.demoStore.getById('users', req.user.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    const userResponse = { ...user };
    delete userResponse.passwordHash;
    return res.json({ success: true, data: userResponse });
  }

  const user = await User.findById(req.user.userId);
  res.json({ success: true, data: user });
});
