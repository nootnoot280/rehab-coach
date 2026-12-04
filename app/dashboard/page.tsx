"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

const LEVEL_EXERCISES: Record<number, { name: string; slug: string }> = {
  1: { name: "Seated Knee Extension", slug: "knee-extension" },
  2: { name: "Sit-to-Stand", slug: "sit-to-stand" },
  3: { name: "Mini Squat", slug: "mini-squat" },
};

export default function Dashboard() {
  const [calibration, setCalibration] = useState({
    kneeMaxExtension: 165,
    kneeMaxFlexion: 45,
    lastUpdated: "Default baseline",
  });

const [progression, setProgression] = useState({
    currentLevel: 1,
    recommendedLevel: 1,
    accuracy: 0,
    rom: 0,
    nextLevel: false,
  });

  const [completedReps, setCompletedReps] = useState(0);
  const dailyGoal = 15;

  useEffect(() => {
    const saved = localStorage.getItem("userCalibration");
    if (saved) {
      setCalibration(JSON.parse(saved));
    }

    const savedProgression = localStorage.getItem("aiProgression");
    if (savedProgression) {
      setProgression(JSON.parse(savedProgression));
    }

    const savedReps = localStorage.getItem("completedReps");
    if (savedReps) {
      setCompletedReps(Number(savedReps));
    }
  }, []);  

return (
    <div className="p-8 pb-16 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Knee Osteoarthritis Dashboard
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Adaptive rehabilitation tracking and daily mobility targets
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl border border-slate-800 bg-slate-900/60">
          <p className="text-xs font-medium text-slate-400">Today&apos;s Goal</p>
          <p className="text-2xl font-bold text-white mt-1">{dailyGoal} Reps</p>
        </div>
        <div className="p-5 rounded-xl border border-slate-800 bg-slate-900/60">
          <p className="text-xs font-medium text-slate-400">Completed</p>
          <p className="text-2xl font-bold text-white mt-1">{completedReps} Reps</p>
        </div>
        <div className="p-5 rounded-xl border border-slate-800 bg-slate-900/60">
          <p className="text-xs font-medium text-slate-400">Recovery Score</p>
          <p className="text-2xl font-bold text-emerald-400 mt-1">{progression.accuracy}/100</p>
        </div>
        <div className="p-5 rounded-xl border border-slate-800 bg-slate-900/60">
          <p className="text-xs font-medium text-slate-400">Active ROM</p>
          <p className="text-2xl font-bold text-white mt-1">
            {calibration.kneeMaxExtension - calibration.kneeMaxFlexion}°
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="p-6 rounded-xl border border-slate-800 bg-slate-900/60 flex flex-col justify-between space-y-5">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-white">
                AI Recommendation
              </h2>
              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                Adaptive Progression
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-lg bg-slate-950/60 border border-slate-800">
                <p className="text-xs text-slate-400">Current Level</p>
                <p className="text-xl font-bold text-white mt-0.5">
                  Level {progression.currentLevel}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  {LEVEL_EXERCISES[progression.currentLevel]?.name ?? "Seated Knee Extension"}
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-emerald-950/40 border border-emerald-800/50">
                <p className="text-xs text-emerald-400">Recommended</p>
                <p className="text-xl font-bold text-emerald-400 mt-0.5">
                  Level {progression.recommendedLevel}
                </p>
                <p className="text-xs text-emerald-300/80 mt-1">
                  {LEVEL_EXERCISES[progression.recommendedLevel]?.name ?? "Sit-to-Stand"}
                </p>
              </div>
            </div>
          </div>

          <Link
            href={`/workout?exercise=${
              LEVEL_EXERCISES[progression.recommendedLevel]?.slug ?? "knee-extension"
            }`}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors"
          >
            <span>
              Start {LEVEL_EXERCISES[progression.recommendedLevel]?.name ?? "Seated Knee Extension"}
            </span>
            <span>→</span>
          </Link>
        </div>

        {/* Personal Calibration Card */}
        <div className="p-6 rounded-xl border border-slate-800 bg-slate-900/60 flex flex-col justify-between space-y-5">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-white">
                Personal Calibration
              </h2>
              <span className="text-xs text-slate-400">
                {calibration.lastUpdated}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-lg bg-slate-950/60 border border-slate-800">
                <p className="text-xs text-slate-400">Knee Extension</p>
                <p className="text-xl font-bold text-white mt-0.5">
                  {calibration.kneeMaxExtension}°
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-slate-950/60 border border-slate-800">
                <p className="text-xs text-slate-400">Knee Flexion</p>
                <p className="text-xl font-bold text-white mt-0.5">
                  {calibration.kneeMaxFlexion}°
                </p>
              </div>
            </div>
          </div>

          <Link
            href="/workout?mode=calibrate"
            className="w-full inline-flex items-center justify-center px-4 py-2.5 text-sm font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
          >
            Recalibrate Angles
          </Link>
        </div>
      </div>
    </div>
  );
}