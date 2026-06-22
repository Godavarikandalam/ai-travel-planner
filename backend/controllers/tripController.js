const Trip = require('../models/Trip');
const { generateJSON } = require('../utils/geminiClient');
const { buildTripPrompt, buildRegenerateDayPrompt } = require('../utils/prompts');

const ALLOWED_BUDGET_TIERS = ['Low', 'Medium', 'High'];

/**
 * Every query in this file is scoped with { userId: req.user.id } (or
 * { _id, userId }). This is what guarantees one user can never read or
 * modify another user's trips, even if they guess a valid trip id.
 */

async function createTrip(req, res, next) {
  try {
    const { destination, durationDays, budgetTier, interests = [] } = req.body;

    if (!destination || !durationDays || !budgetTier) {
      return res.status(400).json({ message: 'destination, durationDays, and budgetTier are required.' });
    }
    if (!ALLOWED_BUDGET_TIERS.includes(budgetTier)) {
      return res.status(400).json({ message: `budgetTier must be one of ${ALLOWED_BUDGET_TIERS.join(', ')}.` });
    }
    const days = Number(durationDays);
    if (!Number.isInteger(days) || days < 1 || days > 30) {
      return res.status(400).json({ message: 'durationDays must be an integer between 1 and 30.' });
    }

    const prompt = buildTripPrompt({ destination, durationDays: days, budgetTier, interests });
    const generated = await generateJSON(prompt);

    const trip = await Trip.create({
      userId: req.user.id,
      destination,
      durationDays: days,
      budgetTier,
      interests,
      itinerary: generated.itinerary || [],
      hotels: generated.hotels || [],
      estimatedBudget: generated.estimatedBudget || {},
      climateSummary: generated.climateSummary || '',
      packingList: generated.packingList || [],
    });

    return res.status(201).json(trip);
  } catch (error) {
    next(error);
  }
}

async function getTrips(req, res, next) {
  try {
    const trips = await Trip.find({ userId: req.user.id }).sort({ createdAt: -1 });
    return res.status(200).json(trips);
  } catch (error) {
    next(error);
  }
}

async function getTripById(req, res, next) {
  try {
    const trip = await Trip.findOne({ _id: req.params.id, userId: req.user.id });
    if (!trip) return res.status(404).json({ message: 'Trip not found.' });
    return res.status(200).json(trip);
  } catch (error) {
    next(error);
  }
}

/**
 * Generic partial update for a trip. Used by the dashboard to persist
 * activity add/remove and packing-list checkbox toggles. Only fields
 * present in the body are touched; userId can never be overwritten.
 */
async function updateTrip(req, res, next) {
  try {
    const allowedFields = ['itinerary', 'hotels', 'estimatedBudget', 'packingList', 'climateSummary'];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }

    const trip = await Trip.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!trip) return res.status(404).json({ message: 'Trip not found.' });
    return res.status(200).json(trip);
  } catch (error) {
    next(error);
  }
}

async function deleteTrip(req, res, next) {
  try {
    const trip = await Trip.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!trip) return res.status(404).json({ message: 'Trip not found.' });
    return res.status(200).json({ message: 'Trip deleted.' });
  } catch (error) {
    next(error);
  }
}

/**
 * Regenerates a single day of an existing trip based on free-text
 * traveler feedback (e.g. "more outdoor activities").
 */
async function regenerateDay(req, res, next) {
  try {
    const { dayNumber, instruction } = req.body;
    if (!dayNumber || !instruction) {
      return res.status(400).json({ message: 'dayNumber and instruction are required.' });
    }

    const trip = await Trip.findOne({ _id: req.params.id, userId: req.user.id });
    if (!trip) return res.status(404).json({ message: 'Trip not found.' });

    const existingDay = trip.itinerary.find((d) => d.dayNumber === Number(dayNumber));
    if (!existingDay) return res.status(404).json({ message: `Day ${dayNumber} not found on this trip.` });

    const prompt = buildRegenerateDayPrompt({
      destination: trip.destination,
      budgetTier: trip.budgetTier,
      interests: trip.interests,
      dayNumber: Number(dayNumber),
      instruction,
      existingDay,
    });

    const newDay = await generateJSON(prompt);

    trip.itinerary = trip.itinerary.map((d) => (d.dayNumber === Number(dayNumber) ? newDay : d));
    await trip.save();

    return res.status(200).json(trip);
  } catch (error) {
    next(error);
  }
}

module.exports = { createTrip, getTrips, getTripById, updateTrip, deleteTrip, regenerateDay };
