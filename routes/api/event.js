const express = require('express');
const { getAllEvents } = require('../../controllers/eventController');
const router = express.Router();

router.route('/').get(getAllEvents)

module.exports = router