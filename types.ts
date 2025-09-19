export enum EventType {
  EXAM = 'exam',
  ACTIVITY = 'activity',
  PROJECT = 'project',
  MEETING = 'meeting',
}

export enum ActionType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
}

export interface TimelineEvent {
  id: string;
  name: string;
  date: Date;
  type: EventType;
  description?: string;
}

export interface ParsedEvent {
  action: ActionType;
  targetEventName?: string; // Name of the event to update/delete
  name?: string;
  date?: string; // ISO string from Gemini
  type?: EventType;
  description?: string;
}

export type View = 'dashboard' | 'timeline' | 'gantt' | 'list' | 'about';