export type QuizMechanic = 'text_mcq' | 'image_mcq';
export type QuizStatus = 'draft' | 'generated' | 'in_review' | 'ready' | 'failed';
export type QuestionStatus = 'generated' | 'edited' | 'verified';

export interface SourceRef {
  id: string;
  type: 'article' | 'image';
  title: string;
  url: string;
  snippet?: string;
  attribution?: string;
}

export interface Topic {
  id: string;
  title: string;
  description: string;
  popularityScore: number;
  popularityDetails: { views7d: number; trend: number; };
  sourceUrl: string;
  createdAt: string;
}

export interface Question {
  id: string;
  quizId: string;
  mechanic: QuizMechanic;
  prompt: string;
  options: string[];
  correctOptionIndex: number;
  sourceRefs: SourceRef[];
  difficulty: 1 | 2 | 3;
  status: QuestionStatus;
  originalPrompt: string;
  mediaUrl?: string;
}

export interface Quiz {
  id: string;
  topicId: string;
  title: string;
  description: string;
  mechanics: QuizMechanic[];
  questions: Question[];
  status: QuizStatus;
  createdAt: string;
}

export interface EditorProfile {
  templateWeights: Record<QuizMechanic, number>;
  editedCount: number;
  verifiedCount: number;
}

export interface PlayerProfile {
  difficultyBiasByMechanic: Record<QuizMechanic, number>;
  recentSignals: string[];
}

export interface AppState {
  topics: Topic[];
  quizzes: Quiz[];
  editorProfile: EditorProfile;
  playerProfile: PlayerProfile;
  isFetching: boolean;
  error: string | null;
}