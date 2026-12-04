"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Webcam from "react-webcam";
import {
  FilesetResolver,
  PoseLandmarker,
} from "@mediapipe/tasks-vision";

const LEVEL_EXERCISES: Record<number, { name: string; slug: string }> = {
  1: { name: "Seated Knee Extension", slug: "knee-extension" },
  2: { name: "Sit-to-Stand", slug: "sit-to-stand" },
  3: { name: "Mini Squat", slug: "mini-squat" },
};

function WorkoutContent() {  
  const searchParams = useSearchParams();
  const exercise = searchParams.get("exercise") ?? "sit-to-stand";
  const exerciseRef = useRef(exercise);
  const [privacyMode, setPrivacyMode] = useState(false);
useEffect(() => {
  exerciseRef.current = exercise;
}, [exercise]);
const currentLevel =
    exercise === "knee-extension"
      ? 1
      : exercise === "sit-to-stand"
      ? 2
      : 3;
  const exerciseInstructions: Record<string, string[]> = {
    "sit-to-stand": [
      "Sit on a chair",
      "Stand up completely",
      "Sit down slowly",
    ],
    "mini-squat": [
      "Lower slowly",
      "Keep knees aligned",
      "Stand back up",
    ],
"knee-extension": [
      "Sit upright in a chair with your back supported and feet flat on the floor",
      "Slowly straighten one leg until your knee is fully extended",
      "Hold the straightened leg steady for 2 to 3 seconds",
      "Lower your foot slowly back to the floor with control",
    ],
    };

  const instructions =
    exerciseInstructions[exercise] ?? exerciseInstructions["sit-to-stand"];
    const getFeedback = (exerciseName: string, angle: number) => {
    switch (exerciseName) {
      case "mini-squat":
        if (angle > 160) {
          return {
            quality: "Excellent",
            message: "Good standing posture. Begin lowering into the squat.",
          };
        }
        if (angle > 90) {
          return {
            quality: "Good",
            message: "Maintain control and keep knees aligned.",
          };
        }
        return {
          quality: "Too Deep",
          message: "Do not squat too low. Slowly return up.",
        };

case "knee-extension":
        if (angle > 160) {
          if (!holdStartRef.current) {
            holdStartRef.current = Date.now();
          }
          const heldSeconds = (Date.now() - holdStartRef.current) / 1000;

          if (heldSeconds >= 2.5) {
            return {
              quality: "Excellent",
              message: "Good hold! Now lower your foot slowly back to the floor.",
            };
          }

          return {
            quality: "Excellent",
            message: "Knee fully straightened. Hold steady for two seconds.",
          };
        }

        // Reset the hold timer as soon as the user starts lowering their leg
        holdStartRef.current = null;

        if (angle > 120) {
          return {
            quality: "Good",
            message: "Keep straightening your lower leg until your shin is parallel to the floor.",
          };
        }

        return {
          quality: "Seated",
          message: "Sit upright with your back supported and slowly lift your foot to straighten your knee.",
        };
      default:
        if (angle > 160) {
          return {
            quality: "Excellent",
            message: "Excellent extension. Return slowly to the seated position.",
          };
        }
        if (angle > 110) {
          return {
            quality: "Good",
            message: "Keep pushing through your heels to stand up.",
          };
        }
        return {
          quality: "Seated",
          message: "Ready. Stand up smoothly when you begin.",
        };
    }
  };
  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [reps, setReps] = useState(0);
  const [stage, setStage] = useState("standing");
  const stageRef = useRef("standing")
  const lastRepTimeRef = useRef(0);
  const [kneeAngle, setKneeAngle] = useState(0);
  const [feedback, setFeedback] = useState("Ready");
  const [formQuality, setFormQuality] = useState("Unknown");
  const isCalibrating = searchParams.get("mode") === "calibrate";
  const [calibratedMax, setCalibratedMax] = useState(180);
  const [recordedExt, setRecordedExt] = useState(0);
  const [recordedFlex, setRecordedFlex] = useState(180);
  const goodRepsRef = useRef(0);
  const peakRomRef = useRef(0);

  useEffect(() => {
    const saved = localStorage.getItem("userCalibration");
    if (saved) {
      const parsed = JSON.parse(saved);
      setCalibratedMax(parsed.kneeMaxExtension || 180);
    }
  }, []);

  useEffect(() => {
    if (!isCalibrating || kneeAngle === 0) return;
    if (kneeAngle > recordedExt) setRecordedExt(Math.round(kneeAngle));
    if (kneeAngle < recordedFlex) setRecordedFlex(Math.round(kneeAngle));
  }, [kneeAngle, isCalibrating]);

  const saveCalibration = () => {
    const data = {
      userId: "001",
      kneeMaxExtension: recordedExt,
      kneeMaxFlexion: recordedFlex,
      lastUpdated: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    localStorage.setItem("userCalibration", JSON.stringify(data));
    setCalibratedMax(recordedExt);
    speak(`Calibration saved. Your maximum knee extension is ${recordedExt} degrees.`);
    alert(`Baseline saved! Max Extension: ${recordedExt}°`);
  };
const [voiceEnabled, setVoiceEnabled] = useState(true);
  const lastSpokenRef = useRef<number>(0);
  const holdStartRef = useRef<number | null>(null);

  const speak = (message: string, force = false) => {
    if (!voiceEnabled || typeof window === "undefined") return;

    const now = Date.now();
    if (!force && now - lastSpokenRef.current < 3500) return;

    window.speechSynthesis.cancel();
    const speech = new SpeechSynthesisUtterance(message);
    speech.rate = 1;
    speech.pitch = 1;
    window.speechSynthesis.speak(speech);
    lastSpokenRef.current = now;
  };

  useEffect(() => {
    if (feedback && feedback !== "Ready" && !isCalibrating) {
      speak(feedback);
    }
  }, [feedback]);

  useEffect(() => {
    if (reps === 15) {
      speak("Exercise completed successfully", true);
    }
  }, [reps]);
  useEffect(() => {
    const originalError = console.error;
    console.error = (...args) => {
      if (
        typeof args[0] === "string" &&
        args[0].includes("Created TensorFlow Lite XNNPACK delegate for CPU")
      ) {
        return;
      }
      originalError(...args);
    };

    return () => {
      console.error = originalError;
    };
  }, []);

  useEffect(() => {
    let poseLandmarker: PoseLandmarker;
    let animationFrameId: number;
    const createPoseLandmarker = async () => {
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
      );

      poseLandmarker = await PoseLandmarker.createFromOptions(
        vision,
        {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
          },
          runningMode: "VIDEO",
          numPoses: 1,
        }
      );

      startDetection();
    };

    const calculateAngle = (
      a: { x: number; y: number },
      b: { x: number; y: number },
      c: { x: number; y: number }
    ) => {
      const radians =
        Math.atan2(c.y - b.y, c.x - b.x) -
        Math.atan2(a.y - b.y, a.x - b.x);

      let angle = Math.abs((radians * 180.0) / Math.PI);

      if (angle > 180) {
        angle = 360 - angle;
      }

      return angle;
    };

    const drawSkeleton = (
      landmarks: any[],
      ctx: CanvasRenderingContext2D,
      width: number,
      height: number,
      color: string
    ) => {
      const connections = [
        [11, 13],
        [13, 15],

        [12, 14],
        [14, 16],

        [11, 12],

        [11, 23],
        [12, 24],

        [23, 24],

        [23, 25],
        [25, 27],

        [24, 26],
        [26, 28],

        [27, 31],
        [28, 32],
      ];

      const x = (value: number) => width - value * width;
      const y = (value: number) => value * height;

      ctx.strokeStyle = color;
      ctx.lineWidth = 4;

      connections.forEach(([start, end]) => {
        const p1 = landmarks[start];
        const p2 = landmarks[end];

        if (!p1 || !p2) return;

        ctx.beginPath();
        ctx.moveTo(x(p1.x), y(p1.y));
        ctx.lineTo(x(p2.x), y(p2.y));
        ctx.stroke();
      });

      landmarks.forEach((point) => {
        ctx.beginPath();
        ctx.arc(
          x(point.x),
          y(point.y),
          5,
          0,
          Math.PI * 2
        );

        ctx.fillStyle = color;
        ctx.fill();
      });
    };

    const startDetection = () => {
      const detect = async () => {
        try {
          const video = webcamRef.current?.video;

          if (
            video &&
            video.readyState >= 2 &&
            video.videoWidth > 0 &&
            canvasRef.current
          ) {
const canvas = canvasRef.current;
const width = canvas.clientWidth;
const height = canvas.clientHeight;

if (canvas.width !== width || canvas.height !== height) {
  canvas.width = width;
  canvas.height = height;
}

const ctx = canvas.getContext("2d");
if (!ctx) {
        animationFrameId = requestAnimationFrame(detect);
        return;
      }

      if (!poseLandmarker) {
        animationFrameId = requestAnimationFrame(detect);
        return;
      }
const results = poseLandmarker.detectForVideo(
  video,
  performance.now()
);
            ctx.clearRect(0, 0, width, height);

            if (
              results.landmarks &&
              results.landmarks.length > 0
            ) {
              const landmarks = results.landmarks[0];

              // RIGHT LEG
              const hip = landmarks[24];
              const knee = landmarks[26];
              const ankle = landmarks[28];

              if (hip && knee && ankle) {
                const angle = calculateAngle(
                  hip,
                  knee,
                  ankle
                );

                setKneeAngle(Math.round(angle));
                console.log({
                  angle: Math.round(angle),
                  stage: stageRef.current,
                });
                let skeletonColor = angle > 100 ? "#22c55e" : "#ef4444";

                drawSkeleton(
                  landmarks,
                  ctx,
                  width,
                  height,
                  skeletonColor
                );
const result = getFeedback(exerciseRef.current, angle);
      setFormQuality(result.quality);
      setFeedback(result.message);
// Exercise-Specific Stage & Rep Counting Logic
          const downStage =
            exerciseRef.current === "mini-squat"
              ? "squatting"
              : exerciseRef.current === "knee-extension"
              ? "flexed"
              : "sitting";

          const upStage =
            exerciseRef.current === "knee-extension" ? "extended" : "standing";

          if (angle < 110 && stageRef.current !== downStage) {
            stageRef.current = downStage;
            setStage(downStage);
          }

if (angle > 165 && stageRef.current === downStage) {
          stageRef.current = upStage;
          setStage(upStage);
          const now = Date.now();
          if (now - lastRepTimeRef.current > 1500) {
            setReps((prev) => {
              const newTotal = prev + 1;

              if (angle >= Math.min(168, calibratedMax - 5)) {
                goodRepsRef.current += 1;
              }
              if (angle > peakRomRef.current) {
                peakRomRef.current = Math.round(angle);
              }

              const targetReps = 5;
              const accuracy = Math.round((goodRepsRef.current / newTotal) * 100);
              const completionRate = Math.min(100, Math.round((newTotal / targetReps) * 100));
              const romPercent = Math.min(100, Math.round((peakRomRef.current / calibratedMax) * 100));
              const nextLevel = accuracy > 85 && completionRate > 90;

              localStorage.setItem(
                "aiProgression",
                JSON.stringify({
                  accuracy,
                  rom: romPercent,
                  completionRate,
                  currentLevel,
                  recommendedLevel: nextLevel ? currentLevel + 1 : currentLevel,
                  nextLevel,
                  focusArea: angle < 170 ? "Full Extension" : "Controlled Tempo",
                })
              );

              const savedTotalReps = Number(localStorage.getItem("completedReps") || 0);
          localStorage.setItem("completedReps", String(savedTotalReps + 1));
          
              return newTotal;
            });
            lastRepTimeRef.current = now;
            console.log("REP COUNTED");
          }
        }

          }
        }
      }
          } catch (e) {
            console.error(e);
          }

animationFrameId = requestAnimationFrame(detect);        };

        detect();
      };

      createPoseLandmarker();
      return () => {
  cancelAnimationFrame(animationFrameId);
};
    }, []);
return (
    <div className="min-h-screen bg-slate-950 text-white p-8 pb-16">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-2 text-white">
          Knee Osteoarthritis Rehabilitation Coach
        </h1>
        <p className="text-center text-slate-400 mb-6">
          AI-powered sit-to-stand assessment using computer vision
        </p>

        {isCalibrating && (
          <div className="max-w-4xl mx-auto bg-blue-950/60 border border-blue-800 p-4 rounded-xl mb-6 flex justify-between items-center">
            <div>
              <h3 className="font-bold text-blue-200">Calibration Mode Active</h3>
              <p className="text-sm text-blue-300">
                Extend and bend your knee once. Peak Extension: <strong>{recordedExt}°</strong> | Peak Flexion: <strong>{recordedFlex}°</strong>
              </p>
            </div>
            <button
              onClick={saveCalibration}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-500"
            >
              Save Baseline
            </button>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-8 items-start">
          {/* Left Column: Toggle + Camera/Skeleton */}
          <div className="space-y-3">
            {/* Skeleton Privacy Mode Toggle */}
            <div className="flex items-center justify-between bg-slate-900/60 px-4 py-3 rounded-xl border border-slate-800 shadow-sm">
              <span className="text-sm font-medium text-slate-200">
                Skeleton Only (Privacy Mode)
              </span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={privacyMode}
                  onChange={(e) => setPrivacyMode(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-400 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
              </label>
            </div>

            {/* Camera & Skeleton Wrapper */}
            <div className="relative rounded-xl overflow-hidden bg-slate-900 border border-slate-800">
              <Webcam
                ref={webcamRef}
                mirrored={true}
                audio={false}
                className={`rounded-xl w-full block transition-opacity duration-200 ${
                  privacyMode ? "opacity-0" : "opacity-100"
                }`}
              />

              <canvas
                ref={canvasRef}
                className="absolute top-0 left-0 w-full h-full"
              />
            </div>
          </div>

          {/* Right Column: Analysis Panel */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 shadow-lg">
            <h2 className="text-2xl font-bold mb-4 text-white capitalize">
              {exercise.replace(/-/g, " ")} Analysis
            </h2>

            {/* Instructions Box */}
            <div className="bg-blue-950/40 border border-blue-900/60 rounded-xl p-4 mb-4">
              <h3 className="text-sm font-semibold text-blue-300 mb-2">
                Instructions
              </h3>
              <ol className="list-decimal list-inside space-y-1 text-sm text-blue-200/90">
                {instructions.map((step, index) => (
                  <li key={index}>{step}</li>
                ))}
              </ol>
            </div>

            <div className="space-y-4">
              {/* Voice Coach Status Card */}
              <div className="p-4 border border-slate-800 rounded-lg bg-slate-950/60 flex justify-between items-center gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-white">Voice Coach</span>
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {voiceEnabled ? "🔊 Enabled" : "🔇 Muted"}
                    </span>
                  </div>
                  <p className="text-sm text-slate-400">
                    Latest Feedback: <strong className="text-slate-200">&quot;{feedback}&quot;</strong>
                  </p>
                </div>

                <button
                  onClick={() => {
                    if (voiceEnabled) window.speechSynthesis.cancel();
                    setVoiceEnabled(!voiceEnabled);
                  }}
                  className="px-3 py-1.5 text-sm font-medium rounded-lg border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700 shrink-0"
                >
                  {voiceEnabled ? "Mute" : "Enable"}
                </button>
              </div>

              {/* Progress Recommendation Card */}
              {reps > 0 && (() => {
                const accuracy = Math.min(100, Math.round((goodRepsRef.current / reps) * 100));
                const completionRate = Math.min(100, Math.round((reps / 5) * 100));
                const romPercent = Math.min(100, Math.round((peakRomRef.current / calibratedMax) * 100));
                const canAdvance = accuracy > 85 && completionRate > 90;

                return (
                  <div className="p-4 border border-slate-800 rounded-lg bg-slate-950/60 space-y-2">
                    <span className="font-semibold text-white block">
                      Progress Recommendation
                    </span>
                    <div className="flex gap-4 text-sm text-slate-400">
                      <span>Accuracy: <strong className="text-white">{accuracy}%</strong></span>
                      <span>ROM: <strong className="text-white">{romPercent}%</strong></span>
                    </div>
                    {canAdvance ? (
                      <p className="text-sm font-medium text-emerald-300 bg-emerald-950/60 border border-emerald-800/60 px-3 py-1.5 rounded-md">
                        ✅ Advance to Level {currentLevel + 1}:{" "}
                        {LEVEL_EXERCISES[currentLevel + 1]?.name ?? "Program Complete"}
                      </p>
                    ) : (
                      <div className="text-sm bg-amber-950/50 border border-amber-800/60 text-amber-300 px-3 py-1.5 rounded-md">
                        <p className="font-medium">⚠️ Continue Practice</p>
                        <p className="text-xs text-amber-200/80">Focus: <strong>Full Extension</strong></p>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* 4 Live Metric Boxes */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-xl">
                  <p className="text-sm text-slate-400">Repetitions</p>
                  <p className="text-2xl font-bold text-white">{reps}</p>
                </div>

                <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-xl">
                  <p className="text-sm text-slate-400">Current Stage</p>
                  <p className="text-2xl font-bold capitalize text-white">{stage}</p>
                </div>

                <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-xl">
                  <p className="text-sm text-slate-400">Knee Angle</p>
                  <p className="text-2xl font-bold text-white">{kneeAngle}°</p>
                </div>

                <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-xl">
                  <p className="text-sm text-slate-400">Feedback</p>
                  <p className="text-lg font-semibold text-white">{feedback}</p>
                </div>
              </div>

              {/* Form Quality Banner */}
              <div
                className={`p-4 rounded-lg text-white text-xl font-bold ${
                  formQuality === "Excellent"
                    ? "bg-emerald-600"
                    : formQuality === "Good"
                    ? "bg-blue-600"
                    : "bg-red-600"
                }`}
              >
                {formQuality}
              </div>
            </div>

            {/* Daily Goal Progress Bar */}
            <div className="mt-6">
              <div className="flex justify-between mb-2 text-slate-300 font-semibold">
                <span>Daily Goal</span>
                <span>{reps}/15</span>
              </div>

              <div className="w-full bg-slate-800 rounded-full h-4">
                <div
                  className="bg-emerald-500 h-4 rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min((reps / 15) * 100, 100)}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function WorkoutPage() {
  return (
    <Suspense fallback={<div className="p-10">Loading workout...</div>}>
      <WorkoutContent />
    </Suspense>
  );
}