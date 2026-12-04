import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-white px-4">
      <h1 className="text-5xl font-bold text-center">
        AI Rehabilitation Coach
      </h1>

      <p className="mt-4 text-slate-400 text-lg text-center">
        Knee Osteoarthritis Exercise Assistant
      </p>

      <Link
        href="/exercises"
        className="mt-8 bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-lg transition-colors"
      >
        Get Started
      </Link>
    </main>
  );
}