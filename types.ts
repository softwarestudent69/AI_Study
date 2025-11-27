export type Page = 'landing' | 'login' | 'signup' | 'dashboard' | 'study';

export interface User {
  name: string;
  email: string;
}

export interface Course {
  id: string;
  title: string;
  progress: number;
  color: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  isFlipped: boolean;
}

export interface Resource {
  id: string;
  name: string;
  type: 'pdf' | 'txt' | 'doc';
  content?: string; // Content for text files
}