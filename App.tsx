import React, { useState, useEffect } from 'react';
import { TimelineEvent, EventType, View } from './types';
import Timeline from './components/Timeline';
import ChatWidget from './components/ChatWidget';
import { useCurrentTime } from './hooks/useCurrentTime';
import RealTimeClock from './components/RealTimeClock';
import NotificationPanel from './components/NotificationPanel';
import NavigationBar from './components/NavigationBar';
import GanttChart from './components/GanttChart';
import ExamList from './components/ExamList';
import MotivationalHeader from './components/MotivationalHeader';
import EventDetailModal from './components/EventDetailModal';
import AboutPage from './components/AboutPage';


const initialEvents: TimelineEvent[] = [
  {
    id: '1',
    name: 'Entrega Proyecto de Física',
    date: new Date(new Date().getTime() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
    type: EventType.PROJECT,
    description: 'Entrega final del proyecto de mecánica cuántica.',
  },
  {
    id: '2',
    name: 'Examen Parcial de Matemáticas',
    date: new Date(new Date().getTime() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
    type: EventType.EXAM,
    description: 'Capítulos 1-5. Se permiten calculadoras.',
  },
  {
    id: '3',
    name: 'Examen Final de Historia',
    date: new Date(new Date().getTime() + 12 * 24 * 60 * 60 * 1000), // 12 days from now
    type: EventType.EXAM,
    description: 'Cubre todo el contenido del semestre.',
  },
  {
    id: '4',
    name: 'Reunión de Equipo',
    date: new Date(new Date().getTime() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
    type: EventType.MEETING,
    description: 'Planificación para el próximo sprint del proyecto.',
  },
    {
    id: '5',
    name: 'Actividad de Voluntariado',
    date: new Date(new Date().getTime() + 8 * 24 * 60 * 60 * 1000), // 8 days from now
    type: EventType.ACTIVITY,
    description: 'Jornada de reforestación en el parque local.',
  },
];


const App: React.FC = () => {
  const [events, setEvents] = useState<TimelineEvent[]>(initialEvents);
  const [activeView, setActiveView] = useState<View>('dashboard');
  const [peekingEvent, setPeekingEvent] = useState<TimelineEvent | null>(null);
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState<any>(null);
  const currentTime = useCurrentTime();

  useEffect(() => {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
    });
  }, []);

  const handleInstallClick = () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      deferredInstallPrompt.userChoice.then((choiceResult: { outcome: string }) => {
        if (choiceResult.outcome === 'accepted') {
          console.log('User accepted the A2HS prompt');
        } else {
          console.log('User dismissed the A2HS prompt');
        }
        setDeferredInstallPrompt(null);
      });
    }
  };

  const addEvent = (event: Omit<TimelineEvent, 'id'>) => {
    setEvents(prevEvents => {
      const newEvent: TimelineEvent = {
        ...event,
        id: new Date().toISOString() + Math.random(),
      };
      const updatedEvents = [...prevEvents, newEvent];
      updatedEvents.sort((a, b) => a.date.getTime() - b.date.getTime());
      return updatedEvents;
    });
  };

  const updateEvent = (targetName: string, updates: Partial<Omit<TimelineEvent, 'id'>>) => {
    setEvents(prevEvents => {
        const eventIndex = prevEvents.findIndex(e => e.name.toLowerCase() === targetName.toLowerCase());
        if (eventIndex === -1) {
            console.warn(`No se pudo actualizar: Evento "${targetName}" no encontrado.`);
            return prevEvents;
        }
        
        const newEvents = [...prevEvents];
        const updatedEvent = { ...newEvents[eventIndex], ...updates };
        newEvents[eventIndex] = updatedEvent;
        
        newEvents.sort((a, b) => a.date.getTime() - b.date.getTime());
        return newEvents;
    });
  };

  const deleteEvent = (targetName: string) => {
    setEvents(prevEvents => {
        const updatedEvents = prevEvents.filter(e => e.name.toLowerCase() !== targetName.toLowerCase());
        if (updatedEvents.length === prevEvents.length) {
          console.warn(`No se pudo eliminar: Evento "${targetName}" no encontrado.`);
        }
        return updatedEvents;
    });
  };
  
  const upcomingEvents = events
    .filter(event => event.date > currentTime)
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  const renderContent = () => {
    switch(activeView) {
      case 'timeline':
        return <Timeline events={events} currentTime={currentTime} />;
      case 'gantt':
        return <GanttChart events={upcomingEvents} currentTime={currentTime} />;
      case 'list':
        const upcomingExams = events
          .filter(event => event.type === EventType.EXAM && event.date > currentTime)
          .sort((a, b) => a.date.getTime() - b.date.getTime());
        return <ExamList exams={upcomingExams} />;
      case 'about':
        return <AboutPage onInstallClick={handleInstallClick} canInstall={!!deferredInstallPrompt} />;
      case 'dashboard':
      default:
        return (
          <div className="space-y-8 px-4">
            <MotivationalHeader />
            <RealTimeClock />
            <NotificationPanel events={upcomingEvents} onPeekEvent={setPeekingEvent} />
          </div>
        );
    }
  }

  return (
    <div className="min-h-screen bg-stone-900 text-stone-300 font-sans flex flex-col">
      <main className="flex-grow overflow-y-auto pb-24 pt-8">
        <div className="max-w-4xl mx-auto">
          {renderContent()}
        </div>
      </main>

      <NavigationBar activeView={activeView} onNavigate={setActiveView} />
      <ChatWidget 
        events={events}
        onAddEvent={addEvent}
        onUpdateEvent={updateEvent}
        onDeleteEvent={deleteEvent}
      />
      <EventDetailModal event={peekingEvent} />
    </div>
  );
};

export default App;