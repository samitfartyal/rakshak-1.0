const Match = require('../models/Match');
const MissingChild = require('../models/MissingChild');
const FoundChild = require('../models/FoundChild');
const { compareFaces } = require('../services/faceRecognitionService');

const searchMatch = async (req, res, next) => {
  try {
    const { foundChildId, imageBase64 } = req.body;

    if (!foundChildId && !imageBase64) {
      return res.status(400).json({ 
        success: false, 
        message: 'Either foundChildId or imageBase64 is required' 
      });
    }

    let foundChild;
    if (foundChildId) {
      foundChild = await FoundChild.findById(foundChildId);
      if (!foundChild) {
        return res.status(404).json({ success: false, message: 'Found child case not found' });
      }
    }

    const activeMissingChildren = await MissingChild.find({ status: 'Active' });
    
    if (activeMissingChildren.length === 0) {
      return res.json({ 
        success: true, 
        message: 'No active missing child cases',
        matches: [] 
      });
    }

    const results = [];
    const threshold = 60;

    for (const missingChild of activeMissingChildren) {
      if (missingChild.images && missingChild.images.length > 0) {
        const comparison = await compareFaces(
          foundChild?.images?.[0] || imageBase64,
          missingChild.images[0]
        );

        if (comparison.similarity >= threshold) {
          results.push({
            missingChild,
            similarityScore: comparison.similarity,
            confidence: comparison.confidence
          });
        }
      }
    }

    results.sort((a, b) => b.similarityScore - a.similarityScore);
    const topMatches = results.slice(0, 3);

    if (topMatches.length > 0 && foundChild) {
      const bestMatch = topMatches[0];
      
      const existingMatch = await Match.findOne({
        missingChildId: bestMatch.missingChild._id,
        foundChildId: foundChild._id
      });

      if (!existingMatch) {
        const newMatch = await Match.create({
          missingChildId: bestMatch.missingChild._id,
          foundChildId: foundChild._id,
          similarityScore: bestMatch.similarityScore,
          matchDetails: {
            confidence: bestMatch.confidence,
            matchedImages: [foundChild.images?.[0], bestMatch.missingChild.images?.[0]]
          }
        });

        await MissingChild.findByIdAndUpdate(bestMatch.missingChild._id, { status: 'Matched' });
        await FoundChild.findByIdAndUpdate(foundChild._id, { 
          status: 'Matched',
          matchedWith: bestMatch.missingChild._id
        });

        results[0].matchId = newMatch._id;
        results[0].requiresConfirmation = true;
      }
    }

    res.json({
      success: true,
      matches: results,
      count: results.length
    });
  } catch (error) {
    next(error);
  }
};

const getMatchById = async (req, res, next) => {
  try {
    const match = await Match.findById(req.params.id)
      .populate('missingChildId')
      .populate('foundChildId');
    
    if (!match) {
      return res.status(404).json({ success: false, message: 'Match not found' });
    }
    res.json({ success: true, data: match });
  } catch (error) {
    next(error);
  }
};

const getAllMatches = async (req, res, next) => {
  try {
    const { status, type } = req.query;
    let query = {};
    
    if (status) {
      query.status = status;
    }

    const matches = await Match.find(query)
      .populate('missingChildId', 'name caseId images parentName phoneNumber')
      .populate('foundChildId', 'caseId images finderName finderPhone')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: matches, count: matches.length });
  } catch (error) {
    next(error);
  }
};

const confirmMatch = async (req, res, next) => {
  try {
    const match = await Match.findByIdAndUpdate(
      req.params.id,
      { 
        status: 'Confirmed',
        confirmedAt: Date.now()
      },
      { new: true }
    ).populate('missingChildId foundChildId');

    if (!match) {
      return res.status(404).json({ success: false, message: 'Match not found' });
    }

    await MissingChild.findByIdAndUpdate(match.missingChildId._id, { status: 'Closed' });
    await FoundChild.findByIdAndUpdate(match.foundChildId._id, { status: 'Closed' });

    res.json({ 
      success: true, 
      data: match,
      parentContact: match.missingChildId.phoneNumber,
      finderContact: match.foundChildId.finderPhone
    });
  } catch (error) {
    next(error);
  }
};

const rejectMatch = async (req, res, next) => {
  try {
    const match = await Match.findByIdAndUpdate(
      req.params.id,
      { status: 'Rejected' },
      { new: true }
    );

    if (!match) {
      return res.status(404).json({ success: false, message: 'Match not found' });
    }
    res.json({ success: true, data: match });
  } catch (error) {
    next(error);
  }
};

const getMatchByMissingChild = async (req, res, next) => {
  try {
    const matches = await Match.find({ missingChildId: req.params.missingId })
      .populate('foundChildId');
    res.json({ success: true, data: matches });
  } catch (error) {
    next(error);
  }
};

const getMatchByFoundChild = async (req, res, next) => {
  try {
    const matches = await Match.find({ foundChildId: req.params.foundId })
      .populate('missingChildId');
    res.json({ success: true, data: matches });
  } catch (error) {
    next(error);
  }
};

const getPendingNotifications = async (req, res, next) => {
  try {
    const matches = await Match.find({ 
      status: 'Pending',
      $or: [
        { 'notificationSent.parent': false },
        { 'notificationSent.finder': false }
      ]
    })
      .populate('missingChildId', 'name caseId parentName phoneNumber')
      .populate('foundChildId', 'caseId finderName finderPhone');

    res.json({ success: true, data: matches, count: matches.length });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  searchMatch,
  getMatchById,
  getAllMatches,
  confirmMatch,
  rejectMatch,
  getMatchByMissingChild,
  getMatchByFoundChild,
  getPendingNotifications
};
