const express = require('express');
const requireAuth = require('../middleware/auth');
const {
  createTrip,
  getTrips,
  getTripById,
  updateTrip,
  deleteTrip,
  regenerateDay,
} = require('../controllers/tripController');

const router = express.Router();

router.use(requireAuth); // every trip route requires a valid logged-in user

router.post('/', createTrip);
router.get('/', getTrips);
router.get('/:id', getTripById);
router.put('/:id', updateTrip);
router.delete('/:id', deleteTrip);
router.post('/:id/regenerate-day', regenerateDay);

module.exports = router;
