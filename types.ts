
export type Language = 'ko' | 'en';
export type MealType = '아침' | '점심' | '저녁' | '간식';
export type Mood = '좋아요' | '그저그래요' | '슬퍼요';
export type CoachPersonality = 'tough' | 'angel' | 'analytic';

export interface DietEntry {
  id: number;
  text: string;
  date: string;
  mealType: MealType;
  mood: Mood;
  images: string[];
  aiAnalysis?: string; // AI 분석 결과 저장 필드
}

export interface ExerciseEntry {
  id: number;
  name: string;
  value: number;
  unit: 'min' | 'km';
  calories: number;
  date: string;
  iconName: string;
}

export interface TodoEntry {
  id: number;
  text: string;
  completed: boolean;
  time: string; // "오전 09:00" 형식
}

export interface ChatMessage {
  role: 'user' | 'ai';
  text: string;
  timestamp: number;
}
