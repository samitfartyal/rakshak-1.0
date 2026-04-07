const express = require('express');
const router = express.Router();
const { 
  searchMatch, 
  getMatchById, 
  getAllMatches,
  confirmMatch,
  rejectMatch,
  getMatchByMissingChild,
  getMatchByFoundChild,
  getPendingNotifications
} = require('../controllers/matchController');

router.post('/search', searchMatch);
router.get('/', getAllMatches);
router.get('/notifications', getPendingNotifications);
router.get('/missing/:missingId', getMatchByMissingChild);
router.get('/found/:foundId', getMatchByFoundChild);
router.get('/:id', getMatchById);
router.put('/:id/confirm', confirmMatch);
router.put('/:id/reject', rejectMatch);

module.exports = router;
