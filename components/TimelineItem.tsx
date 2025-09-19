import React from 'react';
import { TimelineEvent, EventType } from '../types';

interface TimelineItemProps {
  event: TimelineEvent;
  currentTime: Date;
}

const eventTypeStyles: Record<EventType, { borderColor: string; tagBg: string; tagColor: string; name: string }> = {
  [EventType.EXAM]: { borderColor: 'border-red-500', tagBg: 'bg-red-900/50', tagColor: 'text-red-300', name: 'Examen' },
  [EventType.PROJECT]: { borderColor: 'border-orange-500', tagBg: 'bg-orange-900/50', tagColor: 'text-orange-300', name: 'Proyecto' },
  [EventType.MEETING]: { borderColor: 'border-purple-500', tagBg: 'bg-purple-900/50', tagColor: 'text-purple-300', name: 'Reunión' },
  [EventType.ACTIVITY]: { borderColor: 'border-green-500', tagBg: 'bg-green-900/50', tagColor: 'text-green-300', name: 'Actividad' },
};

const DateBlock: React.FC<{ date: Date }> = ({ date }) => {
  const month = date.toLocaleString('es-ES', { month: 'short' }).toUpperCase().replace('.', '');
  const day = date.getDate();

  return (
    <div className="flex flex-col items-center justify-center bg-stone-900 rounded-md p-2 w-16 h-16 mr-4 border border-stone-700">
      <span className="text-sm font-bold text-stone-400">{month}</span>
      <span className="text-2xl font-bold text-stone-200">{day}</span>
    </div>
  );
};

const TimelineItem: React.FC<TimelineItemProps> = ({ event, currentTime }) => {
  const isPast = event.date < currentTime;
  const itemOpacity = isPast ? 'opacity-50' : 'opacity-100';
  const styles = eventTypeStyles[event.type] || eventTypeStyles[EventType.ACTIVITY];

  return (
    <div className={`mb-8 ml-8 relative transition-opacity duration-300 ${itemOpacity}`}>
      <div className="absolute -left-[26px] top-5 h-3 w-3 rounded-full bg-stone-800 border-2 border-stone-600" />
      
      <div className={`relative flex items-start p-4 rounded-lg bg-stone-800/50 border-l-4 ${styles.borderColor}`}>
        <DateBlock date={event.date} />
        <div className="flex-1">
          <div className="flex justify-between items-center">
            <span className={`inline-block px-2 py-0.5 text-xs font-semibold rounded-full ${styles.tagBg} ${styles.tagColor} mb-1`}>
              {styles.name}
            </span>
            {isPast && <span className="text-xs font-medium bg-stone-700 text-stone-400 px-2 py-1 rounded-full">Pasado</span>}
          </div>
          <h3 className="font-bold text-md text-stone-200">{event.name}</h3>
          <p className="text-sm text-stone-400">{event.date.toLocaleString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: true })}</p>
          {event.description && (
            <p className="mt-2 text-sm text-stone-300">{event.description}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default TimelineItem;