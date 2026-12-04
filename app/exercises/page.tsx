import Link from "next/link";

const exercises = [
  {
    name: "Sit-to-Stand",
    description: "Improve strength",
    slug: "sit-to-stand",
  },
  {
    name: "Mini Squat",
    description: "Improve stability",
    slug: "mini-squat",
  },
  {
    name: "Knee Extension",
    description: "Improve mobility",
    slug: "knee-extension",
  },
];

export default function Exercises() {
  return (
    <div className="p-10">
      <h1 className="text-3xl font-bold mb-8">
        Available Rehabilitation Exercises
      </h1>

      {exercises.map((exercise) => (
        <div
          key={exercise.slug}
          className="p-6 border rounded-lg mb-4"
        >
          <h2 className="font-semibold text-xl">
            {exercise.name}
          </h2>
          <p className="text-gray-600 mb-3">
            {exercise.description}
          </p>

          <Link
            href={`/workout?exercise=${exercise.slug}`}
            className="text-blue-600 font-medium hover:underline"
          >
            Start Exercise
          </Link>
        </div>
      ))}
    </div>
  );
}