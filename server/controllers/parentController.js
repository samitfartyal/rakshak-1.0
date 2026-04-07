const MissingChild = require('../models/MissingChild');

const generateCaseId = () => {
  const prefix = 'MISS';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
};

const registerMissingChild = async (req, res, next) => {
  try {
    const {
      name, age, gender, images, lastSeenLocation, dateMissing,
      clothingDescription, uniqueIdentifiers, parentName, phoneNumber,
      alternateContact, address, additionalNotes
    } = req.body;

    const missingChild = await MissingChild.create({
      caseId: generateCaseId(),
      name, age, gender, images, lastSeenLocation, dateMissing,
      clothingDescription, uniqueIdentifiers, parentName, phoneNumber,
      alternateContact, address, additionalNotes
    });

    res.status(201).json({
      success: true,
      data: missingChild
    });
  } catch (error) {
    next(error);
  }
};

const getMissingChild = async (req, res, next) => {
  try {
    const missingChild = await MissingChild.findById(req.params.id);
    if (!missingChild) {
      return res.status(404).json({ success: false, message: 'Case not found' });
    }
    res.json({ success: true, data: missingChild });
  } catch (error) {
    next(error);
  }
};

const getMissingChildByCaseId = async (req, res, next) => {
  try {
    const missingChild = await MissingChild.findOne({ caseId: req.params.caseId });
    if (!missingChild) {
      return res.status(404).json({ success: false, message: 'Case not found' });
    }
    res.json({ success: true, data: missingChild });
  } catch (error) {
    next(error);
  }
};

const getAllMissingChildren = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    let query = {};
    
    if (status) {
      query.status = status;
    }
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { caseId: { $regex: search, $options: 'i' } }
      ];
    }

    const missingChildren = await MissingChild.find(query).sort({ createdAt: -1 });
    res.json({ success: true, data: missingChildren, count: missingChildren.length });
  } catch (error) {
    next(error);
  }
};

const updateMissingChild = async (req, res, next) => {
  try {
    const missingChild = await MissingChild.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!missingChild) {
      return res.status(404).json({ success: false, message: 'Case not found' });
    }
    res.json({ success: true, data: missingChild });
  } catch (error) {
    next(error);
  }
};

const deleteMissingChild = async (req, res, next) => {
  try {
    const missingChild = await MissingChild.findByIdAndDelete(req.params.id);
    if (!missingChild) {
      return res.status(404).json({ success: false, message: 'Case not found' });
    }
    res.json({ success: true, message: 'Case deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerMissingChild,
  getMissingChild,
  getAllMissingChildren,
  updateMissingChild,
  deleteMissingChild,
  getMissingChildByCaseId
};
