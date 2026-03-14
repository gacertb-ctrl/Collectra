const express = require('express');
const router = express.Router();
const {
    createCollection,
    getCollections,
    getCollectionsToday
} = require('../controllers/collectionController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
    .post(protect, createCollection)
    .get(protect, getCollections);

router.get('/today', protect, getCollectionsToday);

module.exports = router;
