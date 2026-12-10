// src/pages/PlayerPage.tsx
import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { CheckCircle2, XCircle, ArrowLeft } from 'lucide-react';

export default function PlayerPage() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const { quizzes, recordPlayerAnswer } = useApp();
  
  const quiz = quizzes.find(q => q.id === quizId);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [isFinished, setIsFinished] = useState(false);

  if (!quiz) {
    return (
      <div className="p-10 text-center flex flex-col items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-800">Опросник не найден</h2>
        <p className="text-slate-500">Возможно, он был удален или ссылка неверна.</p>
        <Link to="/" className="btn-primary">На главную</Link>
      </div>
    );
  }

  const handleSelect = (qId: string, index: number) => {
    if (isFinished) return;
    setAnswers(prev => ({ ...prev, [qId]: index }));
  };

  const handleFinish = () => {
    quiz.questions.forEach(q => {
      const isCorrect = answers[q.id] === q.correctOptionIndex;
      recordPlayerAnswer(quiz.id, q.id, isCorrect, q.mechanic);
    });
    setIsFinished(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const score = quiz.questions.reduce((acc, q) => {
    return acc + (answers[q.id] === q.correctOptionIndex ? 1 : 0);
  }, 0);

  const allQuestionsAnswered = Object.keys(answers).length === quiz.questions.length;

  return (
    <div className="max-w-3xl mx-auto pb-12">
      <button 
        onClick={() => navigate(-1)} 
        className="mb-6 flex items-center gap-2 text-slate-500 hover:text-indigo-600 text-sm font-medium transition-colors"
      >
        <ArrowLeft size={16} /> Назад в редактор
      </button>

      <div className="card mb-6 text-center bg-white">
        <h1 className="text-2xl font-bold text-slate-900">{quiz.title}</h1>
        <p className="text-slate-600 mt-1">{quiz.description}</p>
      </div>

      {isFinished && (
        <div className="card bg-indigo-50 border-indigo-200 mb-8 text-center py-8 shadow-sm">
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Тест завершен!</h2>
          <div className="flex items-center justify-center gap-2 mb-2">
            <p className="text-5xl font-extrabold text-indigo-600">{score}</p>
            <span className="text-2xl text-slate-400 font-medium">/ {quiz.questions.length}</span>
          </div>
          <p className="text-sm text-slate-600 mb-6">
            Твои ответы сохранены. Система адаптации обновила веса сложности.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/adaptation" className="btn-secondary">Посмотреть адаптацию</Link>
            <Link to={`/topic/${quiz.topicId}`} className="btn-primary">Вернуться в редактор</Link>
          </div>
        </div>
      )}

      <div className="space-y-6">
        {quiz.questions.map((q, idx) => {
          const selectedOpt = answers[q.id];
          const isCorrect = selectedOpt === q.correctOptionIndex;
          
          return (
            <div 
              key={q.id} 
              className={`card transition-all duration-300 ${
                isFinished 
                  ? (isCorrect ? 'border-green-300 shadow-green-100/50' : 'border-red-300 shadow-red-100/50') 
                  : 'border-slate-200'
              }`}
            >
              <div className="flex items-start gap-3 mb-4">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 text-slate-600 text-sm font-bold shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <h3 className="text-lg font-semibold text-slate-800 leading-tight">
                  {q.prompt}
                </h3>
              </div>

              {/* ВЫВОД КАРТИНКИ (если она есть) */}
              {q.mediaUrl && (
                <div className="mb-5 flex justify-center bg-slate-100 rounded-lg p-3 min-h-[200px] items-center">
                  <img 
                    src={q.mediaUrl} 
                    alt="Визуальный вопрос" 
                    className="max-h-64 object-contain rounded shadow-sm bg-white"
                    onError={(e) => {
                      // Если картинка битая (404), принудительно меняем на заглушку
                      (e.target as HTMLImageElement).src = 'https://placehold.co/600x400/e2e8f0/64748b?text=Ошибка+загрузки';
                    }}
                  />
                </div>
              )}
              
              <div className="space-y-2">
                {q.options.map((opt, i) => {
                  let btnClass = "w-full text-left px-4 py-3 rounded-lg border transition-all duration-200 ";
                  
                  if (!isFinished) {
                    btnClass += selectedOpt === i 
                      ? "border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600 shadow-sm cursor-pointer" 
                      : "border-slate-200 hover:border-indigo-300 hover:bg-slate-50 cursor-pointer";
                  } else {
                    if (i === q.correctOptionIndex) {
                      btnClass += "border-green-500 bg-green-50 font-medium text-green-900";
                    } else if (i === selectedOpt) {
                      btnClass += "border-red-500 bg-red-50 font-medium text-red-900";
                    } else {
                      btnClass += "border-slate-200 opacity-50 bg-slate-50";
                    }
                  }

                  return (
                    <button 
                      key={i} 
                      disabled={isFinished}
                      onClick={() => handleSelect(q.id, i)}
                      className={btnClass}
                    >
                      <div className="flex items-center justify-between">
                        <span>{opt}</span>
                        {isFinished && i === q.correctOptionIndex && (
                          <CheckCircle2 size={20} className="text-green-600 shrink-0" />
                        )}
                        {isFinished && i === selectedOpt && i !== q.correctOptionIndex && (
                          <XCircle size={20} className="text-red-600 shrink-0" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {!isFinished && (
        <div className="mt-8 flex flex-col items-center gap-3">
          <button 
            onClick={handleFinish} 
            disabled={!allQuestionsAnswered}
            className="btn-primary px-8 py-3 text-lg w-full sm:w-auto shadow-md"
          >
            Завершить тест
          </button>
          {!allQuestionsAnswered && (
            <p className="text-sm text-amber-600 font-medium bg-amber-50 px-3 py-1.5 rounded-full">
              Чтобы завершить, ответьте на все вопросы (отвечено {Object.keys(answers).length} из {quiz.questions.length})
            </p>
          )}
        </div>
      )}
    </div>
  );
}