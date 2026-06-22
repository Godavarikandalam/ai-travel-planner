'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import CreateTripForm from '@/components/CreateTripForm';
import TripCard from '@/components/TripCard';
import ItineraryDayCard from '@/components/ItineraryDayCard';
import BudgetSummary from '@/components/BudgetSummary';
import HotelList from '@/components/HotelList';
import PackingList from '@/components/PackingList';
import { useAuth } from '@/context/AuthContext';
import { api, ApiError } from '@/utils/api';
import type { CreateTripInput, Trip } from '@/types';

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [trips, setTrips] = useState<Trip[]>([]);
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [loadingTrips, setLoadingTrips] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (user) fetchTrips();
  }, [user]);

  async function fetchTrips() {
    setLoadingTrips(true);
    try {
      const data = await api.get<Trip[]>('/api/trips');
      setTrips(data);
      setSelectedTrip((current) => current ?? data[0] ?? null);
      if (data.length === 0) setShowForm(true);
    } catch (err) {
      setError('Could not load your trips.');
    } finally {
      setLoadingTrips(false);
    }
  }

  async function handleCreateTrip(input: CreateTripInput) {
    setCreating(true);
    setError('');
    try {
      const trip = await api.post<Trip>('/api/trips', input);
      setTrips((prev) => [trip, ...prev]);
      setSelectedTrip(trip);
      setShowForm(false);
    } catch (err) {
      throw err instanceof ApiError ? err : new Error('Could not generate the trip.');
    } finally {
      setCreating(false);
    }
  }

  async function handleDeleteTrip(tripId: string) {
    try {
      await api.del(`/api/trips/${tripId}`);
      setTrips((prev) => prev.filter((t) => t._id !== tripId));
      setSelectedTrip((current) => (current?._id === tripId ? null : current));
    } catch {
      setError('Could not delete the trip.');
    }
  }

  async function persistTripUpdate(tripId: string, updates: Partial<Trip>) {
    const updated = await api.put<Trip>(`/api/trips/${tripId}`, updates);
    setSelectedTrip(updated);
    setTrips((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
  }

  async function handleAddActivity(dayNumber: number, title: string) {
    if (!selectedTrip) return;
    const itinerary = selectedTrip.itinerary.map((day) =>
      day.dayNumber === dayNumber
        ? {
            ...day,
            activities: [
              ...day.activities,
              { title, description: 'Added by traveler', estimatedCostUSD: 0, timeOfDay: 'Afternoon' as const },
            ],
          }
        : day
    );
    await persistTripUpdate(selectedTrip._id, { itinerary });
  }

  async function handleRemoveActivity(dayNumber: number, activityIndex: number) {
    if (!selectedTrip) return;
    const itinerary = selectedTrip.itinerary.map((day) =>
      day.dayNumber === dayNumber
        ? { ...day, activities: day.activities.filter((_, i) => i !== activityIndex) }
        : day
    );
    await persistTripUpdate(selectedTrip._id, { itinerary });
  }

  async function handleRegenerateDay(dayNumber: number, instruction: string) {
    if (!selectedTrip) return;
    const updated = await api.post<Trip>(`/api/trips/${selectedTrip._id}/regenerate-day`, {
      dayNumber,
      instruction,
    });
    setSelectedTrip(updated);
    setTrips((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
  }

  async function handleTogglePacking(itemId: string) {
    if (!selectedTrip) return;
    const packingList = selectedTrip.packingList.map((item) =>
      item._id === itemId ? { ...item, isPacked: !item.isPacked } : item
    );
    await persistTripUpdate(selectedTrip._id, { packingList });
  }

  if (authLoading || (!user && !authLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center text-ink/50 font-mono text-sm">
        Checking your session…
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="max-w-6xl mx-auto px-6 py-10 grid lg:grid-cols-[280px_1fr] gap-8">
        {/* Sidebar: trip list + new trip toggle */}
        <aside className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg text-teal">Your trips</h2>
            <button
              onClick={() => setShowForm((s) => !s)}
              className="text-xs font-mono uppercase text-terracotta hover:underline"
            >
              {showForm ? 'Close' : '+ New trip'}
            </button>
          </div>

          {loadingTrips ? (
            <p className="text-sm text-ink/40 font-mono">Loading…</p>
          ) : trips.length === 0 && !showForm ? (
            <p className="text-sm text-ink/50">No trips yet. Create your first one.</p>
          ) : (
            <div className="space-y-3">
              {trips.map((trip) => (
                <TripCard
                  key={trip._id}
                  trip={trip}
                  active={selectedTrip?._id === trip._id}
                  onSelect={() => {
                    setSelectedTrip(trip);
                    setShowForm(false);
                  }}
                  onDelete={() => handleDeleteTrip(trip._id)}
                />
              ))}
            </div>
          )}
        </aside>

        {/* Main panel: either the creation form or the selected trip */}
        <section className="space-y-6">
          {error && <p className="text-sm text-red-600">{error}</p>}

          {showForm ? (
            <CreateTripForm onSubmit={handleCreateTrip} submitting={creating} />
          ) : selectedTrip ? (
            <>
              <div>
                <p className="font-mono text-xs uppercase text-ink/40">{selectedTrip.budgetTier} budget</p>
                <h1 className="font-display text-3xl text-teal">{selectedTrip.destination}</h1>
                <p className="text-ink/60 text-sm">
                  {selectedTrip.durationDays} days
                  {selectedTrip.interests?.length ? ` · ${selectedTrip.interests.join(', ')}` : ''}
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <BudgetSummary budget={selectedTrip.estimatedBudget} />
                <HotelList hotels={selectedTrip.hotels} />
              </div>

              <div className="space-y-6">
                {selectedTrip.itinerary
                  .sort((a, b) => a.dayNumber - b.dayNumber)
                  .map((day) => (
                    <ItineraryDayCard
                      key={day.dayNumber}
                      day={day}
                      onAddActivity={handleAddActivity}
                      onRemoveActivity={handleRemoveActivity}
                      onRegenerateDay={handleRegenerateDay}
                    />
                  ))}
              </div>

              <PackingList
                items={selectedTrip.packingList}
                climateSummary={selectedTrip.climateSummary}
                onToggle={handleTogglePacking}
              />
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-80 ticket-stub rounded-2xl text-center px-6">
              <p className="font-display text-xl text-teal mb-2">No trip selected</p>
              <p className="text-ink/60 text-sm mb-4">Pick a saved trip or create a new one to get started.</p>
              <button
                onClick={() => setShowForm(true)}
                className="bg-terracotta text-sand px-5 py-2.5 rounded-full font-mono text-xs uppercase"
              >
                + New trip
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
