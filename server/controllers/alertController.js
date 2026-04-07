const Alert = require('../models/Alert');

const createAlert = async (req, res, next) => {
  try {
    const { userId, userName, latitude, longitude, address, triggerType } = req.body;
    
    const alert = await Alert.create({
      userId,
      userName: userName || 'Anonymous',
      latitude,
      longitude,
      address,
      triggerType: triggerType || 'manual'
    });

    res.status(201).json({
      success: true,
      data: alert
    });
  } catch (error) {
    next(error);
  }
};

const getAlerts = async (req, res, next) => {
  try {
    const alerts = await Alert.find().sort({ timestamp: -1 }).limit(100);
    res.json({ success: true, data: alerts });
  } catch (error) {
    next(error);
  }
};

const getAlertById = async (req, res, next) => {
  try {
    const alert = await Alert.findById(req.params.id);
    if (!alert) {
      return res.status(404).json({ success: false, message: 'Alert not found' });
    }
    res.json({ success: true, data: alert });
  } catch (error) {
    next(error);
  }
};

const updateAlertStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const alert = await Alert.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!alert) {
      return res.status(404).json({ success: false, message: 'Alert not found' });
    }
    res.json({ success: true, data: alert });
  } catch (error) {
    next(error);
  }
};

module.exports = { createAlert, getAlerts, getAlertById, updateAlertStatus };
