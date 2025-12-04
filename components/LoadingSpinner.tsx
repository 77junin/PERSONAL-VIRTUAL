import React from 'react';

const LoadingSpinner: React.FC = () => {
  const messages = [
      "Analisando seus objetivos...",
      "Consultando princípios de periodização...",
      "Selecionando os melhores exercícios...",
      "Montando sua semana de treinos...",
      "Otimizando volume e intensidade..."
  ];
  const [message, setMessage] = React.useState(messages[0]);

  React.useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      index = (index + 1) % messages.length;
      setMessage(messages[index]);
    }, 2500);
    return () => clearInterval(interval);
  }, []);


  return (
    <div className="flex flex-col items-center justify-center text-center p-8 bg-zinc-800/50 rounded-lg border border-zinc-700">
      <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent border-solid rounded-full animate-spin"></div>
      <p className="mt-4 text-lg font-semibold text-gray-300 transition-opacity duration-500">{message}</p>
      <p className="text-sm text-gray-500 mt-1">A IA está criando seu plano personalizado. Isso pode levar alguns segundos.</p>
    </div>
  );
};

export default LoadingSpinner;