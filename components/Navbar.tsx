import Link from "next/link";

export default function Navbar() {
  return (
<nav className="border-b border-slate-800 bg-slate-900 px-10 py-4 flex gap-6">
      <Link
        href="/dashboard"
        className="text-slate-200 font-semibold hover:text-emerald-400 transition-colors"
      >
        Dashboard
      </Link>
      <Link
        href="/exercises"
        className="text-slate-200 font-semibold hover:text-emerald-400 transition-colors"
      >
        Exercises
      </Link>
      <Link
        href="/workout"
        className="text-slate-200 font-semibold hover:text-emerald-400 transition-colors"
      >
        Workout
      </Link>
    </nav>
  );
}