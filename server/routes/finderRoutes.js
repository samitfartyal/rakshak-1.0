const express = require('express');
const router = express.Router();
const { 
  registerFoundChild, 
  getFoundChild, 
  getAllFoundChildren,
  updateFoundChild,
  deleteFoundChild,
  getFoundChildByCaseId
} = require('../controllers/finderController');

router.post('/', registerFoundChild);
router.get('/', getAllFoundChildren);
router.get('/case/:caseId', getFoundChildByCaseId);
router.get('/:id', getFoundChild);
router.put('/:id', updateFoundChild);
router.delete('/:id', deleteFoundChild);

module.exports = router;
