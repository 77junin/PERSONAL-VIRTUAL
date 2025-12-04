import React from 'react';
import { WorkoutPlan, DailyPlan, Exercise } from '../types';
import ReminderSettings from './ReminderSettings';

interface WorkoutPlanDisplayProps {
  plan: WorkoutPlan;
}

const ExerciseCard: React.FC<{ exercise: Exercise }> = ({ exercise }) => (
  <div className="bg-zinc-800 p-4 rounded-lg border border-zinc-700">
    <h4 className="font-bold text-orange-400">{exercise.name}</h4>
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2 text-sm text-gray-300">
      <p><span className="font-semibold text-gray-500">Séries:</span> {exercise.sets}</p>
      <p><span className="font-semibold text-gray-500">Reps:</span> {exercise.reps}</p>
      <p><span className="font-semibold text-gray-500">Descanso:</span> {exercise.rest}</p>
    </div>
    {exercise.notes && <p className="mt-2 text-xs text-gray-400 italic">Nota: {exercise.notes}</p>}
  </div>
);

const DailyPlanCard: React.FC<{ dailyPlan: DailyPlan }> = ({ dailyPlan }) => (
  <div className="bg-zinc-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-zinc-700 flex flex-col">
    <div className="mb-4">
      <h3 className="text-2xl font-bold text-orange-500">{dailyPlan.day}</h3>
      <p className="text-md text-gray-300">{dailyPlan.focus}</p>
    </div>
    <div className="space-y-4 flex-grow">
      {dailyPlan.exercises.map((ex, index) => (
        <ExerciseCard key={index} exercise={ex} />
      ))}
    </div>
  </div>
);

const WorkoutPlanDisplay: React.FC<WorkoutPlanDisplayProps> = ({ plan }) => {
  return (
    <div className="animate-fade-in">
      <div className="bg-zinc-800 p-6 rounded-lg mb-8 border border-zinc-700 shadow-xl">
        <h2 className="text-2xl font-bold text-amber-400 mb-2">Resumo do Plano</h2>
        <p className="text-gray-300">{plan.summary}</p>
      </div>

      <ReminderSettings weeklyPlan={plan.weeklyPlan} />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
        {plan.weeklyPlan.map((dayPlan, index) => (
          <DailyPlanCard key={index} dailyPlan={dayPlan} />
        ))}
      </div>
    </div>
  );
};

export default WorkoutPlanDisplay;