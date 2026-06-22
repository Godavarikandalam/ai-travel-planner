export interface User {
  id: string;
  name: string;
  email: string;
  createdAt?: string;
}

export type TimeOfDay = 'Morning' | 'Afternoon' | 'Evening';
export type BudgetTier = 'Low' | 'Medium' | 'High';
export type PackingCategory = 'Documents' | 'Clothing' | 'Gear' | 'Other';

export interface Activity {
  _id?: string;
  title: string;
  description: string;
  estimatedCostUSD: number;
  timeOfDay: TimeOfDay;
}

export interface ItineraryDay {
  dayNumber: number;
  theme?: string;
  activities: Activity[];
}

export interface Hotel {
  name: string;
  tier: string;
  estimatedCostNightUSD: number;
  rating: string;
  notes?: string;
}

export interface EstimatedBudget {
  transport: number;
  accommodation: number;
  food: number;
  activities: number;
  total: number;
}

export interface PackingItem {
  _id?: string;
  item: string;
  category: PackingCategory;
  isPacked: boolean;
}

export interface Trip {
  _id: string;
  userId: string;
  destination: string;
  durationDays: number;
  budgetTier: BudgetTier;
  interests: string[];
  itinerary: ItineraryDay[];
  hotels: Hotel[];
  estimatedBudget: EstimatedBudget;
  climateSummary: string;
  packingList: PackingItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateTripInput {
  destination: string;
  durationDays: number;
  budgetTier: BudgetTier;
  interests: string[];
}
