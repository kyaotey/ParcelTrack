const express = require('express');
const trackingController = require('./tracking.controller');

const router = express.Router();

router.get('/:trackingNumber', trackingController.track);

module.exports = router;
