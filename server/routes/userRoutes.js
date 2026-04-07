const express = require('express');
const router = express.Router();
const { createUser, getUser, updateUser, getAllUsers } = require('../controllers/userController');

router.post('/', createUser);
router.get('/:id', getUser);
router.put('/:id', updateUser);
router.get('/', getAllUsers);

module.exports = router;
