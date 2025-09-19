import React, { useState, useRef, useEffect } from 'react';
import { TimelineEvent, ParsedEvent, ActionType } from '../types';
import { parseEventFromText } from '../services/geminiService';
import { MessageIcon } from './icons/MessageIcon';
import { CloseIcon } from './icons/CloseIcon';
import { SendIcon } from './icons/SendIcon';
import { SpinnerIcon } from './icons/SpinnerIcon';

interface ChatWidgetProps {
  events: TimelineEvent[];
  onAddEvent: (event: Omit<TimelineEvent, 'id'>) => void;
  onUpdateEvent: (targetName: string, updates: Partial<Omit<TimelineEvent, 'id'>>) => void;
  onDeleteEvent: (targetName: string) => void;
}

interface ChatMessage {
    sender: 'user' | 'bot';
    text: string;
}

const ChatWidget: React.FC<ChatWidgetProps> = ({ events, onAddEvent, onUpdateEvent, onDeleteEvent }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Draggable state
  const widgetRef = useRef<HTMLButtonElement>(null);
  const isDraggingRef = useRef(false);
  const hasMovedRef = useRef(false);
  const dragStartPos = useRef({ x: 0, y: 0 });
  const initialWidgetPos = useRef({ x: 0, y: 0 });
  const animationFrameId = useRef<number | null>(null);

  useEffect(() => {
    const widget = widgetRef.current;
    if (widget) {
      const initialX = 24;
      const initialY = window.innerHeight - 88;
      widget.style.transform = `translate(${initialX}px, ${initialY}px)`;
      initialWidgetPos.current = { x: initialX, y: initialY };
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
        setMessages([{ sender: 'bot', text: "¡Hola! Puedes pedirme que añada, elimine o reprograme eventos. Por ejemplo: 'Reprograma el examen de historia para el viernes a las 2pm'." }]);
    }
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);
  
  const handleDragStart = (e: React.MouseEvent | React.TouchEvent) => {
    isDraggingRef.current = true;
    hasMovedRef.current = false;

    const clientX = 'touches' in e ? e.nativeEvent.touches[0].clientX : e.nativeEvent.clientX;
    const clientY = 'touches' in e ? e.nativeEvent.touches[0].clientY : e.nativeEvent.clientY;
    
    dragStartPos.current = { x: clientX, y: clientY };
    
    if (widgetRef.current) {
        const rect = widgetRef.current.getBoundingClientRect();
        initialWidgetPos.current = { x: rect.left, y: rect.top };
    }
    document.body.style.userSelect = 'none';

    window.addEventListener('mousemove', handleDragMove);
    window.addEventListener('touchmove', handleDragMove, { passive: false });
    window.addEventListener('mouseup', handleDragEnd);
    window.addEventListener('touchend', handleDragEnd);
  };

  const handleDragMove = (e: MouseEvent | TouchEvent) => {
    if (!isDraggingRef.current) return;
    
    e.preventDefault();

    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    const dx = clientX - dragStartPos.current.x;
    const dy = clientY - dragStartPos.current.y;

    if (!hasMovedRef.current && (Math.abs(dx) > 5 || Math.abs(dy) > 5)) {
        hasMovedRef.current = true;
    }

    if (animationFrameId.current) {
      cancelAnimationFrame(animationFrameId.current);
    }

    animationFrameId.current = requestAnimationFrame(() => {
        const newX = initialWidgetPos.current.x + dx;
        const newY = initialWidgetPos.current.y + dy;
    
        const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(val, max));
        const widget = widgetRef.current;
        if (widget) {
            const clampedX = clamp(newX, 0, window.innerWidth - widget.offsetWidth);
            const clampedY = clamp(newY, 0, window.innerHeight - widget.offsetHeight);
            widget.style.transform = `translate(${clampedX}px, ${clampedY}px)`;
        }
    });
  };

  const handleDragEnd = () => {
    isDraggingRef.current = false;
    document.body.style.userSelect = 'auto';

    if (widgetRef.current) {
        const rect = widgetRef.current.getBoundingClientRect();
        initialWidgetPos.current = { x: rect.left, y: rect.top };
    }

    if (!hasMovedRef.current) {
        setIsOpen(prev => !prev);
    }
    
    window.removeEventListener('mousemove', handleDragMove);
    window.removeEventListener('touchmove', handleDragMove);
    window.removeEventListener('mouseup', handleDragEnd);
    window.removeEventListener('touchend', handleDragEnd);

    if (animationFrameId.current) {
      cancelAnimationFrame(animationFrameId.current);
    }
  };


  const handleSendMessage = async () => {
    if (input.trim() === '' || isLoading) return;

    const userMessage: ChatMessage = { sender: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
        const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const parsedActions: ParsedEvent[] = await parseEventFromText(input, userTimeZone, events);
        
        if (parsedActions.length === 0) {
            setMessages(prev => [...prev, { sender: 'bot', text: "No pude identificar ninguna acción clara en tu mensaje. ¿Puedes intentarlo de nuevo?" }]);
            setIsLoading(false);
            return;
        }

        const confirmations: string[] = [];
        
        for (const action of parsedActions) {
            switch(action.action) {
                case ActionType.CREATE:
                    if (action.name && action.date && action.type) {
                        const eventDate = new Date(action.date);
                        if (!isNaN(eventDate.getTime())) {
                            const newEvent = { name: action.name, date: eventDate, type: action.type, description: action.description };
                            onAddEvent(newEvent);
                            confirmations.push(`He añadido "${action.name}".`);
                        }
                    }
                    break;
                case ActionType.UPDATE:
                    if (action.targetEventName) {
                        const updates: Partial<Omit<TimelineEvent, 'id'>> = {};
                        if (action.name) updates.name = action.name;
                        if (action.date) {
                            const newDate = new Date(action.date);
                            if (!isNaN(newDate.getTime())) updates.date = newDate;
                        }
                        if (action.type) updates.type = action.type;
                        if (action.description !== undefined) updates.description = action.description;
                        
                        if (Object.keys(updates).length > 0) {
                            onUpdateEvent(action.targetEventName, updates);
                            confirmations.push(`He actualizado "${action.targetEventName}".`);
                        }
                    }
                    break;
                case ActionType.DELETE:
                    if (action.targetEventName) {
                        onDeleteEvent(action.targetEventName);
                        confirmations.push(`He eliminado "${action.targetEventName}".`);
                    }
                    break;
            }
        }

        if (confirmations.length > 0) {
            const confirmationText = `¡Listo! ${confirmations.join(' ')} ¿Algo más?`;
            setMessages(prev => [...prev, { sender: 'bot', text: confirmationText }]);
        } else {
             setMessages(prev => [...prev, { sender: 'bot', text: "Entendí lo que pediste, pero no pude completar la acción. Por favor, asegúrate de que el nombre del evento sea correcto o que los detalles sean válidos." }]);
        }

    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Lo siento, no pude procesar eso.";
        setMessages(prev => [...prev, { sender: 'bot', text: errorMessage }]);
    } finally {
        setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
        handleSendMessage();
    }
  };

  return (
    <>
      <button
        ref={widgetRef}
        onMouseDown={handleDragStart}
        onTouchStart={handleDragStart}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          touchAction: 'none'
        }}
        className={`h-16 w-16 bg-amber-600 hover:bg-amber-700 rounded-full text-white shadow-lg flex items-center justify-center transform hover:scale-110 transition-transform duration-200 ease-in-out z-50 ${isDraggingRef.current ? 'cursor-grabbing' : 'cursor-grab'}`}
        aria-label="Abrir chat"
      >
        {isOpen ? <CloseIcon /> : <MessageIcon />}
      </button>

      {isOpen && (
        <div className="fixed bottom-24 right-6 w-full max-w-sm h-auto max-h-[70vh] bg-stone-900 rounded-2xl shadow-2xl flex flex-col z-40 border border-stone-700 overflow-hidden animate-fade-in-up">
            <header className="p-4 bg-stone-950/70 backdrop-blur-sm flex justify-between items-center border-b border-stone-800">
                <h3 className="font-bold text-lg text-stone-200">Asistente de Horario</h3>
                <button onClick={() => setIsOpen(false)} className="text-stone-400 hover:text-stone-200">
                    <CloseIcon />
                </button>
            </header>

            <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-stone-900">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xs md:max-w-md lg:max-w-xs rounded-xl px-4 py-2 shadow-sm ${msg.sender === 'user' ? 'bg-amber-600 text-white' : 'bg-stone-800 text-stone-300 border border-stone-700'}`}>
                            {msg.text}
                        </div>
                    </div>
                ))}
                {isLoading && (
                     <div className="flex justify-start">
                        <div className="bg-stone-800 text-stone-300 rounded-xl px-4 py-2 flex items-center space-x-2 border border-stone-700">
                           <SpinnerIcon />
                           <span>Pensando...</span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <footer className="p-3 border-t border-stone-800 bg-stone-950/70 backdrop-blur-sm">
                <div className="flex items-center bg-stone-800 rounded-lg">
                    <input 
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder="Añadir, eliminar, cambiar..."
                        className="w-full bg-transparent p-3 focus:outline-none text-stone-200 placeholder-stone-500"
                        disabled={isLoading}
                    />
                    <button onClick={handleSendMessage} disabled={isLoading} className="p-3 text-amber-500 hover:text-amber-400 disabled:text-stone-600 disabled:cursor-not-allowed">
                        <SendIcon />
                    </button>
                </div>
            </footer>
        </div>
      )}
      <style>{`
        @keyframes fade-in-up {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
            animation: fade-in-up 0.3s ease-out forwards;
        }
      `}</style>
    </>
  );
};

export default ChatWidget;