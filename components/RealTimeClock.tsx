import React, { useState, useEffect } from 'react';

const DigitalClock: React.FC = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timerId = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timerId);
  }, []);

  const timeString = time.toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
  
  const dateString = time.toLocaleDateString('es-ES', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="flex flex-col items-center justify-center space-y-2 text-center">
      <div className="font-mono text-6xl md:text-7xl font-bold text-stone-100 tracking-wider">
        {timeString}
      </div>
      <p className="text-stone-400 text-lg capitalize tracking-wide">{dateString}</p>
    </div>
  );
};

export default DigitalClock;