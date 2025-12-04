import React, { useState, useCallback } from 'react';
import { WorkoutFormData, WorkoutPlan } from './types';
import WorkoutForm from './components/WorkoutForm';
import WorkoutPlanDisplay from './components/WorkoutPlanDisplay';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorMessage from './components/ErrorMessage';
import { generateWorkoutPlan } from './services/geminiService';

const App: React.FC = () => {
  const [formData, setFormData] = useState<WorkoutFormData | null>(null);
  const [workoutPlan, setWorkoutPlan] = useState<WorkoutPlan | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleFormSubmit = useCallback(async (data: WorkoutFormData) => {
    setIsLoading(true);
    setError(null);
    setWorkoutPlan(null);
    setFormData(data);
    try {
      const plan = await generateWorkoutPlan(data);
      setWorkoutPlan(plan);
    } catch (err) {
      console.error(err);
      setError('Falha ao gerar o plano de treino. Verifique o console para mais detalhes e tente novamente.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleReset = () => {
    setFormData(null);
    setWorkoutPlan(null);
    setError(null);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-zinc-900 text-gray-200 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-400">
            Personal Virtual
          </h1>
          <p className="mt-2 text-lg text-gray-400">
            Construa o plano de treino definitivo para seus objetivos e nível.
          </p>
        </header>

        <main>
          {!workoutPlan && !isLoading && <WorkoutForm onSubmit={handleFormSubmit} />}
          
          {isLoading && <LoadingSpinner />}
          
          {error && <ErrorMessage message={error} onRetry={() => formData && handleFormSubmit(formData)} />}

          {workoutPlan && (
            <div>
              <WorkoutPlanDisplay plan={workoutPlan} />
              <div className="text-center mt-8">
                <button
                  onClick={handleReset}
                  className="bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-opacity-50"
                >
                  Criar Novo Plano
                </button>
              </div>
            </div>
          )}
        </main>
        <footer className="text-center mt-12 text-gray-600 text-sm">
          <p>Powered by Gemini API. Crie um plano de treino que evolui com você.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;