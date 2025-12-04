import React, { useState, useEffect, useCallback, useRef } from 'react';
import { DailyPlan } from '../types';

interface ReminderSettingsProps {
  weeklyPlan: DailyPlan[];
}

const dayMap: { [key: string]: number } = {
  'Domingo': 0, 'Segunda': 1, 'Segunda-feira': 1, 'Terça': 2, 'Terça-feira': 2, 'Quarta': 3, 'Quarta-feira': 3,
  'Quinta': 4, 'Quinta-feira': 4, 'Sexta': 5, 'Sexta-feira': 5, 'Sábado': 6
};

const iconUrl = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23F97316'%3E%3Cpath d='M20.57 14.86L22 13.43L20.57 12L17 15.57L15.57 17L12 13.43L8.43 17L7 15.57L10.57 12L7 8.43L8.43 7L12 10.57L15.57 7L17 8.43L13.43 12L17 15.57L18.43 17L22 13.43L20.57 14.86M3.43 12L7 8.43L5.57 7L2 10.57L3.43 12M7 15.57L3.43 12L2 13.43L5.57 17L7 15.57Z'/%3E%3C/svg%3E";

const ReminderSettings: React.FC<ReminderSettingsProps> = ({ weeklyPlan }) => {
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [isEnabled, setIsEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState('08:00');
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  // FIX: In browser environments, setTimeout returns a number, not a NodeJS.Timeout object.
  const timerIdsRef = useRef<number[]>([]);

  useEffect(() => {
    if ('Notification' in window) {
      setPermission(Notification.permission);
      const savedSettings = localStorage.getItem('workoutReminderSettings');
      if (savedSettings) {
        const { enabled, time } = JSON.parse(savedSettings);
        setIsEnabled(enabled);
        setReminderTime(time);
      }
    }
  }, []);

  const clearReminders = useCallback(() => {
    timerIdsRef.current.forEach(clearTimeout);
    timerIdsRef.current = [];
  }, []);

  const scheduleReminders = useCallback(() => {
    clearReminders();
    if (!isEnabled || permission !== 'granted') return;

    const now = new Date();
    const [hour, minute] = reminderTime.split(':').map(Number);
    const scheduledDays: string[] = [];

    const newTimerIds = weeklyPlan.map(plan => {
      const workoutDayOfWeek = dayMap[plan.day.split('-')[0]];
      if (workoutDayOfWeek === undefined) return null;

      let nextWorkoutDate = new Date();
      nextWorkoutDate.setHours(hour, minute, 0, 0);
      
      let daysUntilNextWorkout = (workoutDayOfWeek - now.getDay() + 7) % 7;
      if (daysUntilNextWorkout === 0 && nextWorkoutDate.getTime() < now.getTime()) {
        daysUntilNextWorkout = 7;
      }
      nextWorkoutDate.setDate(now.getDate() + daysUntilNextWorkout);

      const delay = nextWorkoutDate.getTime() - now.getTime();
      if (delay > 0) {
        scheduledDays.push(`${plan.day} às ${reminderTime}`);
        return setTimeout(() => {
          new Notification('Personal Virtual - Hora do Treino!', {
            body: `É hora de treinar! Hoje o foco é: ${plan.focus}.`,
            icon: iconUrl,
          });
        }, delay);
      }
      return null;
    // FIX: In browser environments, setTimeout returns a number, not a NodeJS.Timeout object. The type guard should check for 'number'.
    }).filter((id): id is number => id !== null);
    
    timerIdsRef.current = newTimerIds;
    return scheduledDays;
  }, [weeklyPlan, isEnabled, reminderTime, permission, clearReminders]);

  const handleRequestPermission = async () => {
    if (!('Notification' in window)) {
        setFeedbackMessage("Este navegador não suporta notificações.");
        return;
    }
    const status = await Notification.requestPermission();
    setPermission(status);
    if (status === 'granted') {
      setFeedbackMessage("Permissão concedida! Agora você pode ativar os lembretes.");
      setTimeout(() => setFeedbackMessage(null), 4000);
    } else {
       setFeedbackMessage("Permissão negada. Você pode alterar isso nas configurações do seu navegador.");
    }
  };

  const handleSaveSettings = () => {
    const settings = { enabled: isEnabled, time: reminderTime };
    localStorage.setItem('workoutReminderSettings', JSON.stringify(settings));
    
    if (isEnabled && permission === 'granted') {
        const scheduledDays = scheduleReminders();
        setFeedbackMessage(scheduledDays && scheduledDays.length > 0
            ? `Lembretes agendados para: ${scheduledDays.join(', ')}.`
            : "Nenhum treino futuro para agendar lembretes esta semana."
        );
    } else if (!isEnabled) {
        clearReminders();
        setFeedbackMessage("Lembretes desativados.");
    } else {
        setFeedbackMessage("É necessário permitir as notificações para salvar os lembretes.");
    }

    setTimeout(() => setFeedbackMessage(null), 5000);
  };

  if (!('Notification' in window)) {
    return null; // Don't render component if notifications aren't supported
  }

  const renderContent = () => {
    if (permission === 'denied') {
      return <p className="text-sm text-yellow-400">As notificações estão bloqueadas. Para usar os lembretes, você precisa permitir notificações nas configurações do seu navegador.</p>;
    }
    if (permission === 'default') {
      return (
        <button onClick={handleRequestPermission} className="bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded-lg text-sm">
          Permitir Lembretes de Treino
        </button>
      );
    }
    return (
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center">
          <label htmlFor="reminderToggle" className="mr-2 font-semibold text-gray-300">Lembretes:</label>
          <button
            id="reminderToggle"
            onClick={() => setIsEnabled(!isEnabled)}
            className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${isEnabled ? 'bg-orange-600' : 'bg-zinc-600'}`}
          >
            <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${isEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>
        <div className="flex items-center">
          <label htmlFor="reminderTime" className="mr-2 font-semibold text-gray-300">Horário:</label>
          <input
            type="time"
            id="reminderTime"
            value={reminderTime}
            onChange={(e) => setReminderTime(e.target.value)}
            disabled={!isEnabled}
            className="bg-zinc-700 border border-zinc-600 text-white text-sm rounded-lg focus:ring-orange-500 focus:border-orange-500 p-1.5 disabled:opacity-50"
          />
        </div>
        <button onClick={handleSaveSettings} className="bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded-lg text-sm">
          Salvar
        </button>
      </div>
    );
  };

  return (
    <div className="bg-zinc-800 p-4 rounded-lg mb-8 border border-zinc-700 shadow-xl">
      <h3 className="text-xl font-bold text-amber-400 mb-3">Lembretes de Treino</h3>
      {renderContent()}
      {feedbackMessage && <p className="text-sm text-green-400 mt-3 transition-opacity duration-300">{feedbackMessage}</p>}
    </div>
  );
};

export default ReminderSettings;
