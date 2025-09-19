import React from 'react';
import { TimelineEvent } from '../types';
import TimelineItem from './TimelineItem';

interface TimelineProps {
  events: TimelineEvent[];
  currentTime: Date;
}

const Timeline: React.FC<TimelineProps> = ({ events, currentTime }) => {
  const sortedEvents = [...events].sort((a, b) => a.date.getTime() - b.date.getTime());

  return (
    <div className="bg-stone-800/50 border border-stone-700 rounded-xl p-4 sm:p-6 shadow-lg mx-4">
      <h2 className="text-lg font-bold text-stone-100 mb-6">Cronograma de Actividades</h2>
      <div className="relative border-l-2 border-stone-700 ml-4">
        {sortedEvents.length > 0 ? (
          sortedEvents.map(event => (
            <TimelineItem key={event.id} event={event} currentTime={currentTime} />
          ))
        ) : (
          <div className="pl-8 pb-4 text-stone-500">Tu cronograma está vacío. ¡Añade un evento usando el chat!</div>
        )}
      </div>
    </div>
  );
};

export default Timeline;