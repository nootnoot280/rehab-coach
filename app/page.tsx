import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
      <h1 className="text-5xl font-bold">
        AI Rehabilitation Coach
      </h1>

      <p className="mt-4 text-gray-600">
        Knee Osteoarthritis Exercise Assistant
      </p>

      <Link
        href="/exercises"
        className="mt-8 bg-blue-600 text-white px-6 py-3 rounded-lg"
      >
        Get Started
      </Link>
    </main>
  );
}