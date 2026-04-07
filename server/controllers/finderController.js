const FoundChild = require('../models/FoundChild');

const generateCaseId = () => {
  const prefix = 'FOUND';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
};

const registerFoundChild = async (req, res, next) => {
  try {
    const {
      images, approximateAge, gender, foundLocation, timeFound,
      condition, finderName, finderPhone, finderEmail, additionalNotes
    } = req.body;

    const foundChild = await FoundChild.create({
      caseId: generateCaseId(),
      images, approximateAge, gender, foundLocation, timeFound,
      condition, finderName, finderPhone, finderEmail, additionalNotes
    });

    res.status(201).json({
      success: true,
      data: foundChild
    });
  } catch (error) {
    next(error);
  }
};

const getFoundChild = async (req, res, next) => {
  try {
    const foundChild = await FoundChild.findById(req.params.id);
    if (!foundChild) {
      return res.status(404).json({ success: false, message: 'Case not found' });
    }
    res.json({ success: true, data: foundChild });
  } catch (error) {
    next(error);
  }
};

const getFoundChildByCaseId = async (req, res, next) => {
  try {
    const foundChild = await FoundChild.findOne({ caseId: req.params.caseId });
    if (!foundChild) {
      return res.status(404).json({ success: false, message: 'Case not found' });
    }
    res.json({ success: true, data: foundChild });
  } catch (error) {
    next(error);
  }
};

const getAllFoundChildren = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    let query = {};
    
    if (status) {
      query.status = status;
    }
    
    if (search) {
      query.$or = [
        { caseId: { $regex: search, $options: 'i' } },
        { finderName: { $regex: search, $options: 'i' } }
      ];
    }

    const foundChildren = await FoundChild.find(query).sort({ createdAt: -1 });
    res.json({ success: true, data: foundChildren, count: foundChildren.length });
  } catch (error) {
    next(error);
  }
};

const updateFoundChild = async (req, res, next) => {
  try {
    const foundChild = await FoundChild.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!foundChild) {
      return res.status(404).json({ success: false, message: 'Case not found' });
    }
    res.json({ success: true, data: foundChild });
  } catch (error) {
    next(error);
  }
};

const deleteFoundChild = async (req, res, next) => {
  try {
    const foundChild = await FoundChild.findByIdAndDelete(req.params.id);
    if (!foundChild) {
      return res.status(404).json({ success: false, message: 'Case not found' });
    }
    res.json({ success: true, message: 'Case deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerFoundChild,
  getFoundChild,
  getAllFoundChildren,
  updateFoundChild,
  deleteFoundChild,
  getFoundChildByCaseId
};
