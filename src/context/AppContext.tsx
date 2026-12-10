
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AppState, Topic, Quiz, Question } from '../types';

const STORAGE_KEY = 'quiz-factory-state-v1';

const initialState: AppState = {
  topics: [],
  quizzes: [],
  editorProfile: { templateWeights: { text_mcq: 1, image_mcq: 1 }, editedCount: 0, verifiedCount: 0 },
  playerProfile: { difficultyBiasByMechanic: { text_mcq: 0, image_mcq: 0 }, recentSignals: [] },
  isFetching: false,
  error: null,
};

interface AppContextType extends AppState {
  addTopicAndQuizzes: (topic: Topic, quizzes: Quiz[]) => void;
  updateQuestion: (quizId: string, questionId: string, updatedQ: Partial<Question>) => void;
  markQuizReady: (quizId: string) => void;
  recordPlayerAnswer: (quizId: string, questionId: string, isCorrect: boolean, mechanic: any) => void;
  resetAdaptation: () => void;
  deleteTopic: (topicId: string) => void; // <-- ДОБАВИЛИ
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : initialState;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const addTopicAndQuizzes = (topic: Topic, quizzes: Quiz[]) => {
    setState(prev => ({
      ...prev,
      topics: [topic, ...prev.topics.filter(t => t.id !== topic.id)],
      quizzes: [...prev.quizzes.filter(q => q.topicId !== topic.id), ...quizzes]
    }));
  };

  const updateQuestion = (quizId: string, questionId: string, updatedQ: Partial<Question>) => {
    setState(prev => ({
      ...prev,
      quizzes: prev.quizzes.map(quiz => {
        if (quiz.id !== quizId) return quiz;
        return { ...quiz, questions: quiz.questions.map(q => q.id === questionId ? { ...q, ...updatedQ, status: 'edited' } : q) };
      }),
      editorProfile: { ...prev.editorProfile, editedCount: prev.editorProfile.editedCount + 1 }
    }));
  };

  const markQuizReady = (quizId: string) => {
    setState(prev => ({
      ...prev,
      quizzes: prev.quizzes.map(q => q.id === quizId ? { ...q, status: 'ready' } : q)
    }));
  };

  const recordPlayerAnswer = (quizId: string, questionId: string, isCorrect: boolean, mechanic: any) => {
    setState(prev => {
      const quiz = prev.quizzes.find(q => q.id === quizId);
      const question = quiz?.questions.find(q => q.id === questionId);
      if (!question) return prev;

      const delta = (isCorrect ? 1 : -1) * 0.1 * question.difficulty;
      const currentBias = prev.playerProfile.difficultyBiasByMechanic[mechanic as 'text_mcq' | 'image_mcq'] || 0;
      
      return {
        ...prev,
        playerProfile: {
          ...prev.playerProfile,
          difficultyBiasByMechanic: {
            ...prev.playerProfile.difficultyBiasByMechanic,
            [mechanic]: Math.max(-1, Math.min(1, Number((currentBias + delta).toFixed(2))))
          },
          recentSignals: [
            `Ответ (${mechanic === 'text_mcq' ? 'Текст' : 'Картинки'}): ${isCorrect ? 'Верно' : 'Ошибка'}. Сдвиг: ${delta > 0 ? '+' : ''}${delta.toFixed(2)}`,
            ...prev.playerProfile.recentSignals
          ].slice(0, 10)
        }
      };
    });
  };

  const resetAdaptation = () => {
    setState(prev => ({
      ...prev,
      editorProfile: initialState.editorProfile,
      playerProfile: initialState.playerProfile,
    }));
  };

  // ФУНКЦИЯ УДАЛЕНИЯ ТЕМЫ И ЕЁ ОПРОСНИКОВ
  const deleteTopic = (topicId: string) => {
    setState(prev => ({
      ...prev,
      topics: prev.topics.filter(t => t.id !== topicId),
      quizzes: prev.quizzes.filter(q => q.topicId !== topicId)
    }));
  };

  return (
    <AppContext.Provider value={{ 
      ...state, addTopicAndQuizzes, updateQuestion, markQuizReady, recordPlayerAnswer, resetAdaptation, deleteTopic 
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};