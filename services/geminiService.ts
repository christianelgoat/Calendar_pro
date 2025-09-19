import { GoogleGenAI, Type } from "@google/genai";
import { ParsedEvent, EventType, ActionType, TimelineEvent } from '../types';

if (!process.env.API_KEY) {
  // Fallback for development environments if API_KEY is not set.
  // This should not be used in production.
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      process.env.API_KEY = "mock-api-key-for-development";
      console.warn("Usando una clave de API de prueba para el servicio Gemini. Para funcionalidad real, provea una variable de entorno API_KEY válida.");
  } else {
      console.error("API_KEY no está configurada. La funcionalidad de IA estará deshabilitada.");
  }
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const eventSchema = {
  type: Type.OBJECT,
  properties: {
    action: {
      type: Type.STRING,
      enum: [ActionType.CREATE, ActionType.UPDATE, ActionType.DELETE],
      description: "La acción a realizar: 'create' para un nuevo evento, 'update' para modificar uno existente, o 'delete' para eliminar uno."
    },
    targetEventName: {
        type: Type.STRING,
        description: "Para acciones 'update' o 'delete', el nombre exacto del evento existente al que se apunta. Debe coincidir con un nombre de la lista de eventos actuales proporcionada."
    },
    name: {
      type: Type.STRING,
      description: "Para 'create' o 'update', el nombre nuevo o actualizado del evento."
    },
    date: {
      type: Type.STRING,
      description: "Para 'create' o 'update', la nueva fecha y hora en formato ISO 8601 UTC."
    },
    type: {
      type: Type.STRING,
      enum: [EventType.EXAM, EventType.ACTIVITY, EventType.PROJECT, EventType.MEETING],
      description: "Para 'create' o 'update', el tipo de evento."
    },
    description: {
      type: Type.STRING,
      description: "Para 'create' o 'update', la descripción nueva o actualizada."
    }
  },
  required: ['action']
};

const responseSchema = {
  type: Type.ARRAY,
  items: eventSchema
};

export const parseEventFromText = async (text: string, timeZone: string, currentEvents: TimelineEvent[]): Promise<ParsedEvent[]> => {
    const today = new Date();
    const eventContext = currentEvents.length > 0
        ? `Aquí está la lista de eventos actuales del usuario (nombre, fecha):\n${currentEvents.map(e => `- "${e.name}", ${e.date.toLocaleString('es-ES', { timeZone: 'UTC' })}`).join('\n')}`
        : "El calendario del usuario está actualmente vacío.";

    const prompt = `
      Eres un asistente de gestión de calendario altamente capaz. Tu tarea es analizar la solicitud de un usuario y traducirla en una o más acciones ('create', 'update', 'delete') sobre su lista de eventos. Devuelve un array de objetos JSON que coincida con el esquema proporcionado.

      Información de contexto:
      - Fecha y hora actual: ${today.toISOString()}
      - Zona horaria del usuario: ${timeZone}
      - ${eventContext}

      Reglas críticas:
      1.  Determina la intención: ¿El usuario quiere crear, actualizar o eliminar un evento? Rellena el campo 'action'.
      2.  Para 'update' o 'delete': Identifica el evento objetivo por su nombre de la lista de eventos actuales. Rellena 'targetEventName' con el nombre exacto del evento de la lista. Si no estás seguro, no realices la acción.
      3.  Para 'create': Rellena 'name', 'date', y 'type'. 'description' es opcional.
      4.  Para 'update': Rellena 'targetEventName' y solo los campos que el usuario quiere cambiar (name, date, type, description).
      5.  Interpretación de fechas: Procesa TODAS las fechas y horas relativas (ej. "mañana a las 4pm") estrictamente dentro de la zona horaria del usuario (${timeZone}) y luego conviértelas a una cadena UTC ISO 8601 válida. Esto es vital.
      6.  Manejo de múltiples acciones: Si el usuario pide varias cosas (ej. "borra el examen de historia y añade uno de arte"), devuelve un array con un objeto para cada acción.
      7.  Si no se puede realizar una acción de forma segura (ej. el evento a eliminar no existe), no incluyas esa acción en tu respuesta.

      Solicitud del usuario: "${text}"
    `;
    
    if (process.env.API_KEY === "mock-api-key-for-development") {
        console.log("Simulando llamada a la API de Gemini con contexto de eventos:", currentEvents);
        await new Promise(res => setTimeout(res, 1000));
        
        const lowercasedText = text.toLowerCase();
        
        if (lowercasedText.includes('elimina') || lowercasedText.includes('borra')) {
            const target = currentEvents.find(e => lowercasedText.includes(e.name.toLowerCase().split(' ')[1] || ''));
            if(target){
                return [{ action: ActionType.DELETE, targetEventName: target.name }];
            }
        }

        if (lowercasedText.includes('cambia') || lowercasedText.includes('reprograma')) {
             const target = currentEvents.find(e => lowercasedText.includes(e.name.toLowerCase().split(' ')[1] || ''));
             if(target){
                const futureDate = new Date();
                futureDate.setDate(futureDate.getDate() + 10); // 10 days from now
                futureDate.setHours(14, 0, 0, 0); // 2 PM
                return [{ action: ActionType.UPDATE, targetEventName: target.name, date: futureDate.toISOString() }];
             }
        }
        
        const futureDate = new Date();
        futureDate.setDate(futureDate.getDate() + 3);
        futureDate.setHours(16, 0, 0, 0);

        const mockEvent: ParsedEvent = {
            action: ActionType.CREATE,
            name: `Prueba: ${text.substring(0, 20)}`,
            date: futureDate.toISOString(),
            type: EventType.ACTIVITY,
            description: "Evento de prueba generado.",
        };
        return [mockEvent];
    }

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema,
            },
        });

        const jsonString = response.text.trim();
        const parsedData = JSON.parse(jsonString);

        if (!Array.isArray(parsedData)) {
            throw new Error('La IA no devolvió una lista de eventos.');
        }

        return parsedData as ParsedEvent[];
    } catch (error) {
        console.error("Error al llamar a la API de Gemini:", error);
        throw new Error("No pude entender los detalles del evento. Por favor, intenta formular tu solicitud de manera diferente.");
    }
};