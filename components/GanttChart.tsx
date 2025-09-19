import React, { useState } from 'react';
import { TimelineEvent, EventType } from '../types';
import { ResizeIcon } from './icons/ResizeIcon';

interface GanttChartProps {
  events: TimelineEvent[];
  currentTime: Date;
}

const eventTypeStyles: Record<EventType, { bg: string; border: string }> = {
  [EventType.EXAM]: { bg: 'bg-red-500/30', border: 'border-red-500' },
  [EventType.PROJECT]: { bg: 'bg-orange-500/30', border: 'border-orange-500' },
  [EventType.MEETING]: { bg: 'bg-purple-500/30', border: 'border-purple-500' },
  [EventType.ACTIVITY]: { bg: 'bg-green-500/30', border: 'border-green-500' },
};

const GanttChart: React.FC<GanttChartProps> = ({ events, currentTime }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const today = new Date(currentTime);
  today.setHours(0, 0, 0, 0);
  const daysInView = 30;

  const dates = Array.from({ length: daysInView }, (_, i) => {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    return date;
  });

  const getDaysFromStart = (eventDate: Date) => {
    const eventDay = new Date(eventDate);
    eventDay.setHours(0, 0, 0, 0);
    const diffTime = eventDay.getTime() - today.getTime();
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
  };
  
  const relevantEvents = events.filter(event => {
      const days = getDaysFromStart(event.date);
      // Ensure we only show events that are happening from today onwards
      return event.date >= currentTime && days >= 0 && days < daysInView;
  });

  const eventColumnWidth = isExpanded ? '320px' : '120px';

  return (
    <div className="bg-stone-800/50 border border-stone-700 rounded-xl p-4 sm:p-6 shadow-lg mx-4 overflow-x-auto">
      <h2 className="text-lg font-bold text-stone-100 mb-4">Vista de 30 Días</h2>
      <div className="grid transition-all duration-300" style={{ gridTemplateColumns: `${eventColumnWidth} repeat(${daysInView}, minmax(40px, 1fr))` }}>
        {/* Header Row */}
        <div className="sticky left-0 bg-stone-800 font-semibold text-sm text-stone-400 border-r border-b border-stone-700 p-2 z-10 flex items-center justify-between">
          <span>Evento</span>
          <button onClick={() => setIsExpanded(!isExpanded)} className="text-stone-500 hover:text-stone-300 ml-2" title={isExpanded ? 'Colapsar' : 'Expandir'}>
            <ResizeIcon />
          </button>
        </div>
        {dates.map((date, index) => (
          <div key={index} className="text-center font-semibold text-sm text-stone-400 border-b border-stone-700 p-2">
            <div>{date.getDate()}</div>
            <div className="text-xs text-stone-500">{date.toLocaleString('es-ES', { month: 'short' })}</div>
          </div>
        ))}

        {/* Event Rows */}
        {relevantEvents.length > 0 ? relevantEvents.map((event, eventIndex) => {
          const daysFromStart = getDaysFromStart(event.date);
          const styles = eventTypeStyles[event.type];
          return (
            <React.Fragment key={event.id}>
              <div 
                className={`sticky left-0 bg-stone-800 text-sm text-stone-300 font-medium p-2 border-r border-stone-700 flex items-center z-10 ${!isExpanded && 'truncate'}`}
                title={event.name}
              >
                {event.name}
              </div>
              <div className="col-span-30 relative" style={{ gridColumn: `span ${daysInView}` }}>
                <div 
                  className={`absolute h-8 top-1/2 -translate-y-1/2 flex items-center px-2 rounded-md border ${styles.bg} ${styles.border}`}
                  style={{ left: `calc(${(100 / daysInView) * daysFromStart}% + 4px)`, width: `calc(${100 / daysInView}% - 8px)` }}
                  title={`${event.name} - ${event.date.toLocaleDateString()}`}
                >
                   {/* Point marker, could expand to show bar */}
                </div>
              </div>
            </React.Fragment>
          );
        }) : (
             <div className="col-span-31 p-8 text-center text-stone-500">
                No hay eventos programados para los próximos 30 días.
            </div>
        )}
      </div>
    </div>
  );
};

export default GanttChart;