import React from 'react';
import { TimelineEvent, EventType } from '../types';

interface EventDetailModalProps {
  event: TimelineEvent | null;
}

const eventTypeConfig: Record<EventType, { label: string; tagBg: string; tagColor: string }> = {
  [EventType.EXAM]: { label: 'Examen', tagBg: 'bg-red-900/50', tagColor: 'text-red-300' },
  [EventType.PROJECT]: { label: 'Proyecto', tagBg: 'bg-orange-900/50', tagColor: 'text-orange-300' },
  [EventType.MEETING]: { label: 'Reunión', tagBg: 'bg-purple-900/50', tagColor: 'text-purple-300' },
  [EventType.ACTIVITY]: { label: 'Actividad', tagBg: 'bg-green-900/50', tagColor: 'text-green-300' },
};


const EventDetailModal: React.FC<EventDetailModalProps> = ({ event }) => {
  if (!event) {
    return null;
  }

  const styles = eventTypeConfig[event.type] || eventTypeConfig[EventType.ACTIVITY];
  
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="w-full max-w-md bg-stone-800 border border-stone-700 rounded-2xl shadow-2xl p-6 transform animate-scale-in">
        <div className="flex justify-between items-start mb-4">
            <h2 className="text-2xl font-bold text-stone-100 flex-1 pr-4">{event.name}</h2>
            <span className={`inline-block px-3 py-1 text-sm font-semibold rounded-full ${styles.tagBg} ${styles.tagColor} flex-shrink-0`}>
              {styles.label}
            </span>
        </div>
        
        <div className="space-y-4">
          <div>
            <p className="text-sm font-semibold text-amber-400">Fecha y Hora</p>
            <p className="text-stone-300">{event.date.toLocaleString('es-ES', { dateStyle: 'full', timeStyle: 'long' })}</p>
          </div>
          
          {event.description && (
            <div>
              <p className="text-sm font-semibold text-amber-400">Descripción</p>
              <p className="text-stone-300">{event.description}</p>
            </div>
          )}
        </div>
      </div>
       <style>{`
        @keyframes fade-in {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        @keyframes scale-in {
            from { opacity: 0; transform: scale(0.95); }
            to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in {
            animation: fade-in 0.2s ease-out forwards;
        }
        .animate-scale-in {
            animation: scale-in 0.2s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default EventDetailModal;
