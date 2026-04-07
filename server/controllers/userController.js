const User = require('../models/User');

const createUser = async (req, res, next) => {
  try {
    const { name, emergencyContact, voiceDetection, shakeDetection, tapCount } = req.body;
    
    const user = await User.create({
      name,
      emergencyContact,
      voiceDetection,
      shakeDetection,
      tapCount
    });

    res.status(201).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const { name, emergencyContact, voiceDetection, shakeDetection, tapCount } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, emergencyContact, voiceDetection, shakeDetection, tapCount },
      { new: true, runValidators: true }
    );
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
};

module.exports = { createUser, getUser, updateUser, getAllUsers };
