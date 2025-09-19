import React, { useRef } from 'react';
import { TimelineEvent, EventType } from '../types';
import { BellIcon } from './icons/BellIcon';

interface NotificationPanelProps {
  events: TimelineEvent[];
  onPeekEvent: (event: TimelineEvent | null) => void;
}

const formatRelativeTime = (date: Date): string => {
  const now = new Date();
  const diffSeconds = Math.round((date.getTime() - now.getTime()) / 1000);
  const diffDays = Math.floor(diffSeconds / (24 * 60 * 60));

  if (diffDays === 0) return 'Hoy a las ' + date.toLocaleTimeString('es-ES', { hour: 'numeric', minute: '2-digit' });
  if (diffDays === 1) return 'Mañana a las ' + date.toLocaleTimeString('es-ES', { hour: 'numeric', minute: '2-digit' });
  if (diffDays > 1 && diffDays < 7) return `En ${diffDays} días, ` + date.toLocaleDateString('es-ES', { weekday: 'long' });
  return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });
};

const eventTypeConfig: Record<EventType, { label: string; color: string }> = {
  [EventType.EXAM]: { label: 'Examen', color: 'bg-red-500' },
  [EventType.PROJECT]: { label: 'Proyecto', color: 'bg-orange-500' },
  [EventType.MEETING]: { label: 'Reunión', color: 'bg-purple-500' },
  [EventType.ACTIVITY]: { label: 'Actividad', color: 'bg-green-500' },
};


const NotificationPanel: React.FC<NotificationPanelProps> = ({ events, onPeekEvent }) => {
  const upcomingEvents = events.slice(0, 3);
  const pressTimer = useRef<NodeJS.Timeout | null>(null);

  const handlePressStart = (event: TimelineEvent) => {
    pressTimer.current = setTimeout(() => {
      onPeekEvent(event);
    }, 500); // 500ms for long press
  };

  const handlePressEnd = () => {
    if (pressTimer.current) {
      clearTimeout(pressTimer.current);
    }
    onPeekEvent(null);
  };
  

  return (
    <div className="bg-stone-800/50 border border-stone-700 rounded-xl p-6 shadow-lg">
      <div className="flex items-center mb-4">
        <BellIcon />
        <h2 className="text-lg font-bold text-stone-100 ml-2">Próximamente</h2>
      </div>
      <div className="space-y-4">
        {upcomingEvents.length > 0 ? (
          upcomingEvents.map(event => (
            <div 
              key={event.id} 
              className="flex items-start p-3 bg-stone-900/70 rounded-lg border border-stone-700/80 cursor-pointer select-none"
              onMouseDown={() => handlePressStart(event)}
              onMouseUp={handlePressEnd}
              onMouseLeave={handlePressEnd}
              onTouchStart={() => handlePressStart(event)}
              onTouchEnd={handlePressEnd}
            >
              <div className={`w-2 h-2 rounded-full ${eventTypeConfig[event.type]?.color || 'bg-stone-400'} mt-1.5 mr-3 flex-shrink-0`}></div>
              <div>
                <p className="font-semibold text-stone-200">{event.name}</p>
                <p className="text-sm text-stone-400">{formatRelativeTime(event.date)}</p>
              </div>
            </div>
          ))
        ) : (
           <div className="text-center py-6 border-2 border-dashed border-stone-700 rounded-lg">
            <p className="text-stone-500 text-sm">No tienes eventos próximos. ¡Todo despejado!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationPanel;