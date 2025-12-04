import React, { useState, useCallback } from 'react';
import { WorkoutFormData, ExperienceLevel, PrimaryGoal, SplitType, Equipment } from '../types';

interface WorkoutFormProps {
  onSubmit: (data: WorkoutFormData) => void;
}

const daysOfWeek = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];

const FormInput: React.FC<{ label: string; id: string; children: React.ReactNode }> = ({ label, id, children }) => (
  <div className="mb-6">
    <label htmlFor={id} className="block mb-2 text-sm font-medium text-orange-400">{label}</label>
    {children}
  </div>
);

const WorkoutForm: React.FC<WorkoutFormProps> = ({ onSubmit }) => {
  const [formData, setFormData] = useState<Partial<WorkoutFormData>>({
    name: '',
    age: 30,
    gender: 'Masculino',
    experienceLevel: ExperienceLevel.Intermediate,
    trainingFrequency: 4,
    sessionDuration: 60,
    primaryGoal: PrimaryGoal.Hypertrophy,
    addCardio: false,
    availableDays: ['Segunda', 'Terça', 'Quinta', 'Sexta'],
    priorityMuscles: '',
    musclesToAvoid: '',
    preferredSplit: SplitType.UpperLower,
    equipment: Equipment.FullGym,
  });

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const isCheckbox = type === 'checkbox';
    
    if (isCheckbox) {
        const checked = (e.target as HTMLInputElement).checked;
        setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
        setFormData(prev => ({ ...prev, [name]: (type === 'number' && value !== '') ? parseInt(value, 10) : value }));
    }
  }, []);

  const handleDayToggle = useCallback((day: string) => {
    setFormData(prev => {
      const currentDays = prev.availableDays || [];
      const newDays = currentDays.includes(day)
        ? currentDays.filter(d => d !== day)
        : [...currentDays, day];
      return { ...prev, availableDays: newDays, trainingFrequency: newDays.length };
    });
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if((formData.availableDays?.length || 0) > 0) {
        onSubmit(formData as WorkoutFormData);
    } else {
        alert("Por favor, selecione pelo menos um dia de treino.");
    }
  };

  return (
    <div className="bg-zinc-800 p-6 sm:p-8 rounded-lg shadow-2xl border border-zinc-700">
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
        
        {/* Coluna 1 */}
        <div>
          <h3 className="text-xl font-bold mb-4 text-amber-400 border-b-2 border-orange-500 pb-2">Informações Pessoais</h3>
          <FormInput label="Nome/Apelido" id="name">
            <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} className="bg-zinc-700 border border-zinc-600 text-white text-sm rounded-lg focus:ring-orange-500 focus:border-orange-500 block w-full p-2.5" placeholder="João" required />
          </FormInput>
          <div className="grid grid-cols-2 gap-4">
            <FormInput label="Idade" id="age">
              <input type="number" id="age" name="age" value={formData.age} onChange={handleChange} className="bg-zinc-700 border border-zinc-600 text-white text-sm rounded-lg focus:ring-orange-500 focus:border-orange-500 block w-full p-2.5" required />
            </FormInput>
            <FormInput label="Gênero" id="gender">
              <select id="gender" name="gender" value={formData.gender} onChange={handleChange} className="bg-zinc-700 border border-zinc-600 text-white text-sm rounded-lg focus:ring-orange-500 focus:border-orange-500 block w-full p-2.5">
                <option>Masculino</option>
                <option>Feminino</option>
                <option>Outro</option>
              </select>
            </FormInput>
          </div>
          <FormInput label="Nível de Experiência" id="experienceLevel">
            <select id="experienceLevel" name="experienceLevel" value={formData.experienceLevel} onChange={handleChange} className="bg-zinc-700 border border-zinc-600 text-white text-sm rounded-lg focus:ring-orange-500 focus:border-orange-500 block w-full p-2.5">
              <option value={ExperienceLevel.Beginner}>1: Iniciante</option>
              <option value={ExperienceLevel.Intermediate}>2: Intermediário</option>
              <option value={ExperienceLevel.Advanced}>3: Avançado</option>
              <option value={ExperienceLevel.VeryAdvanced}>4: Muito Avançado</option>
              <option value={ExperienceLevel.Athlete}>5: Atleta/Competidor</option>
            </select>
          </FormInput>
           <FormInput label="Tempo por Sessão (minutos)" id="sessionDuration">
              <input type="number" id="sessionDuration" name="sessionDuration" value={formData.sessionDuration} onChange={handleChange} className="bg-zinc-700 border border-zinc-600 text-white text-sm rounded-lg focus:ring-orange-500 focus:border-orange-500 block w-full p-2.5" required />
            </FormInput>
        </div>

        {/* Coluna 2 */}
        <div>
          <h3 className="text-xl font-bold mb-4 text-amber-400 border-b-2 border-orange-500 pb-2">Objetivos e Preferências</h3>
          <FormInput label="Objetivo Principal" id="primaryGoal">
            <select id="primaryGoal" name="primaryGoal" value={formData.primaryGoal} onChange={handleChange} className="bg-zinc-700 border border-zinc-600 text-white text-sm rounded-lg focus:ring-orange-500 focus:border-orange-500 block w-full p-2.5">
              <option value={PrimaryGoal.Hypertrophy}>Hipertrofia</option>
              <option value={PrimaryGoal.MaxStrength}>Força Máxima</option>
              <option value={PrimaryGoal.WeightLoss}>Emagrecimento/Condicionamento</option>
              <option value={PrimaryGoal.Endurance}>Resistência Muscular</option>
            </select>
          </FormInput>
          <FormInput label="Divisão Preferida" id="preferredSplit">
             <select id="preferredSplit" name="preferredSplit" value={formData.preferredSplit} onChange={handleChange} className="bg-zinc-700 border border-zinc-600 text-white text-sm rounded-lg focus:ring-orange-500 focus:border-orange-500 block w-full p-2.5">
              <option value={SplitType.PPL}>PPL (Push, Pull, Legs)</option>
              <option value={SplitType.ABCDE}>ABCDE (Um grupo por dia)</option>
              <option value={SplitType.UpperLower}>Upper/Lower (Superior/Inferior)</option>
              <option value={SplitType.FullBody}>Full Body (Corpo Inteiro)</option>
              <option value={SplitType.Mixed}>Mista (Sugestão da IA)</option>
            </select>
          </FormInput>
           <FormInput label="Equipamento Disponível" id="equipment">
            <select id="equipment" name="equipment" value={formData.equipment} onChange={handleChange} className="bg-zinc-700 border border-zinc-600 text-white text-sm rounded-lg focus:ring-orange-500 focus:border-orange-500 block w-full p-2.5">
              <option value={Equipment.FullGym}>Academia Completa</option>
              <option value={Equipment.LimitedGym}>Academia com Poucos Equipamentos</option>
              <option value={Equipment.HomeBodyweight}>Casa/Peso Corporal</option>
            </select>
          </FormInput>
          <div className="flex items-center mb-6">
            <input id="addCardio" name="addCardio" type="checkbox" checked={formData.addCardio} onChange={handleChange} className="w-4 h-4 text-orange-600 bg-zinc-700 border-zinc-600 rounded focus:ring-orange-600 ring-offset-zinc-800 focus:ring-2"/>
            <label htmlFor="addCardio" className="ml-2 text-sm font-medium text-orange-400">Adicionar 1-2 sessões de Cardio/HIIT?</label>
          </div>
        </div>

        {/* Full width */}
        <div className="md:col-span-2">
            <h3 className="text-xl font-bold mb-4 text-amber-400 border-b-2 border-orange-500 pb-2">Disponibilidade e Foco</h3>
             <FormInput label={`Dias de Treino Disponíveis (Frequência: ${formData.trainingFrequency}x)`} id="availableDays">
                <div className="flex flex-wrap gap-2">
                {daysOfWeek.map(day => (
                    <button type="button" key={day} onClick={() => handleDayToggle(day)} className={`px-4 py-2 text-sm font-medium rounded-full transition-colors ${formData.availableDays?.includes(day) ? 'bg-orange-600 text-white' : 'bg-zinc-700 hover:bg-zinc-600 text-gray-300'}`}>
                    {day}
                    </button>
                ))}
                </div>
            </FormInput>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
                <FormInput label="Grupos Musculares Prioritários (Opcional)" id="priorityMuscles">
                    <input type="text" id="priorityMuscles" name="priorityMuscles" value={formData.priorityMuscles} onChange={handleChange} className="bg-zinc-700 border border-zinc-600 text-white text-sm rounded-lg focus:ring-orange-500 focus:border-orange-500 block w-full p-2.5" placeholder="Peitoral e Ombro" />
                </FormInput>
                <FormInput label="Grupos a Evitar/Recuperar (Ex: lesão)" id="musclesToAvoid">
                    <input type="text" id="musclesToAvoid" name="musclesToAvoid" value={formData.musclesToAvoid} onChange={handleChange} className="bg-zinc-700 border border-zinc-600 text-white text-sm rounded-lg focus:ring-orange-500 focus:border-orange-500 block w-full p-2.5" placeholder="Lombar - evitar agachamento livre" />
                </FormInput>
            </div>
        </div>

        <div className="md:col-span-2 text-center mt-4">
          <button type="submit" className="text-white bg-gradient-to-r from-orange-500 to-amber-500 hover:bg-gradient-to-bl focus:ring-4 focus:outline-none focus:ring-orange-800 font-bold rounded-lg text-lg px-8 py-3.5 text-center transition-transform transform hover:scale-105">
            Gerar Meu Plano de Treino
          </button>
        </div>
      </form>
    </div>
  );
};

export default WorkoutForm;