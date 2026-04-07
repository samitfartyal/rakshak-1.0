const express = require('express');
const router = express.Router();
const { 
  registerMissingChild, 
  getMissingChild, 
  getAllMissingChildren,
  updateMissingChild,
  deleteMissingChild,
  getMissingChildByCaseId
} = require('../controllers/parentController');

router.post('/', registerMissingChild);
router.get('/', getAllMissingChildren);
router.get('/case/:caseId', getMissingChildByCaseId);
router.get('/:id', getMissingChild);
router.put('/:id', updateMissingChild);
router.delete('/:id', deleteMissingChild);

module.exports = router;
