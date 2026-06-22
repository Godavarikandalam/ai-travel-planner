import Link from 'next/link';
import Navbar from '@/components/Navbar';

export default function Home() {
  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="max-w-6xl mx-auto px-6 py-16 md:py-24 grid md:grid-cols-2 gap-12 items-center">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-terracotta mb-4">
            Gate&nbsp;01 — Trip Planning, Automated
          </p>
          <h1 className="font-display text-5xl md:text-6xl leading-[1.05] text-teal mb-6">
            Your next trip,
            <br />
            planned by an agent
            <br />
            who never sleeps.
          </h1>
          <p className="text-ink/70 text-lg mb-8 max-w-md">
            Tell it where you&apos;re going, for how long, and what you love.
            It builds the full day-by-day plan, a real budget, and a hotel
            shortlist — and lets you rewrite any day on the spot.
          </p>
          <Link
            href="/register"
            className="inline-block bg-teal text-sand px-7 py-3.5 rounded-full font-mono text-sm uppercase tracking-wider hover:bg-terracotta transition"
          >
            Plan a trip →
          </Link>
        </div>

        {/* Signature element: a boarding-pass style ticket previewing the product */}
        <div className="ticket-stub rounded-2xl shadow-xl shadow-ink/10 overflow-hidden fade-in">
          <div className="bg-teal text-sand px-6 py-4 flex justify-between items-baseline">
            <span className="font-display text-xl">Voyage Pass</span>
            <span className="font-mono text-xs uppercase tracking-widest text-sand/70">Sample Itinerary</span>
          </div>
          <div className="grid grid-cols-2 gap-4 p-6 font-mono text-sm">
            <div>
              <p className="text-ink/50 text-xs uppercase">Destination</p>
              <p className="text-lg">Kyoto, JP</p>
            </div>
            <div>
              <p className="text-ink/50 text-xs uppercase">Duration</p>
              <p className="text-lg">5 Days</p>
            </div>
            <div>
              <p className="text-ink/50 text-xs uppercase">Budget Tier</p>
              <p className="text-lg">Medium</p>
            </div>
            <div>
              <p className="text-ink/50 text-xs uppercase">Est. Total</p>
              <p className="text-lg text-terracotta">$1,420</p>
            </div>
          </div>
          <div className="perforated-edge mx-6" />
          <div className="p-6 pt-4 text-sm text-ink/70">
            <p className="font-display text-base text-teal mb-1">Day 1 — Arrival &amp; Gion</p>
            <p>Fushimi Inari at dawn · Gion district stroll · Kaiseki dinner</p>
          </div>
        </div>
      </main>

      <section className="max-w-6xl mx-auto px-6 pb-24 grid md:grid-cols-3 gap-8">
        {[
          {
            title: 'Built day by day',
            body: 'Every itinerary is generated activity-by-activity, timed across morning, afternoon, and evening.',
          },
          {
            title: 'Budget, not a guess',
            body: 'Transport, stay, food, and activities are estimated against real costs for your destination and tier.',
          },
          {
            title: 'Pack for the climate',
            body: 'A weather-aware checklist is generated alongside your plan, so nothing gets left behind.',
          },
        ].map((f, i) => (
          <div key={f.title} className="border-t-2 border-terracotta pt-4">
            <p className="font-mono text-xs text-ink/40 mb-2">0{i + 1}</p>
            <h3 className="font-display text-xl text-teal mb-2">{f.title}</h3>
            <p className="text-ink/70 text-sm">{f.body}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
