/**
 * All prompt templates live here so the controller stays readable and
 * the JSON contract the AI must follow is defined in exactly one place.
 */

function buildTripPrompt({ destination, durationDays, budgetTier, interests }) {
  return `
You are a meticulous travel planning agent. Create a detailed, realistic
${durationDays}-day itinerary for a trip to ${destination}.

Traveler preferences:
- Budget tier: ${budgetTier} (Low = budget hostels/street food, Medium = 3-star
  hotels and a mix of paid/free activities, High = 4-5 star comfort and premium
  experiences)
- Interests: ${interests.join(', ') || 'general sightseeing'}

Requirements:
- Plan exactly ${durationDays} days, numbered 1 through ${durationDays}.
- Each day should have 2-4 activities spread across Morning/Afternoon/Evening,
  matching the traveler's interests where possible.
- Suggest exactly 3 hotels: one Budget, one Mid-range, one Luxury, with
  realistic nightly costs in USD for ${destination}.
- Estimate a total trip budget broken into transport, accommodation, food,
  and activities, using realistic local costs for ${destination} and the
  ${budgetTier} tier. "total" must equal the sum of the four categories.
- Write a one-sentence climateSummary describing the typical weather a
  traveler should expect in ${destination} (use general seasonal knowledge).
- Generate a packingList of 8-14 items split across categories Documents,
  Clothing, Gear, and Other, tailored to the climate and the planned
  activities (e.g. hiking boots if a hike is planned, rain gear if the
  climate is wet).

Return ONLY a valid JSON object with exactly this shape and no extra text:
{
  "itinerary": [
    {
      "dayNumber": 1,
      "theme": "Short theme for the day",
      "activities": [
        { "title": "string", "description": "string", "estimatedCostUSD": 0, "timeOfDay": "Morning" }
      ]
    }
  ],
  "hotels": [
    { "name": "string", "tier": "Budget", "estimatedCostNightUSD": 0, "rating": "4.5/5", "notes": "string" }
  ],
  "estimatedBudget": {
    "transport": 0,
    "accommodation": 0,
    "food": 0,
    "activities": 0,
    "total": 0
  },
  "climateSummary": "string",
  "packingList": [
    { "item": "string", "category": "Documents", "isPacked": false }
  ]
}
`.trim();
}

function buildRegenerateDayPrompt({ destination, budgetTier, interests, dayNumber, instruction, existingDay }) {
  return `
You are revising a single day of an existing travel itinerary for a trip to
${destination}. Budget tier: ${budgetTier}. Traveler interests: ${
    interests.join(', ') || 'general sightseeing'
  }.

The current plan for Day ${dayNumber} is:
${JSON.stringify(existingDay)}

The traveler's feedback / instruction for this day is:
"${instruction}"

Rewrite ONLY this day to satisfy the instruction, keeping it realistic for
${destination} and consistent with the ${budgetTier} budget tier. Keep 2-4
activities across Morning/Afternoon/Evening.

Return ONLY a valid JSON object with exactly this shape and no extra text:
{
  "dayNumber": ${dayNumber},
  "theme": "Short theme for the day",
  "activities": [
    { "title": "string", "description": "string", "estimatedCostUSD": 0, "timeOfDay": "Morning" }
  ]
}
`.trim();
}

module.exports = { buildTripPrompt, buildRegenerateDayPrompt };
