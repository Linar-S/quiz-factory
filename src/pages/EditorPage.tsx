
import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ExternalLink, Edit3, CheckCircle, Play, Save, Image as ImageIcon } from 'lucide-react';
import { Question } from '../types';

export default function EditorPage() {
  const { topicId } = useParams();
  const { topics, quizzes, updateQuestion, markQuizReady } = useApp();
  
  const topic = topics.find(t => t.id === topicId);
  const topicQuizzes = quizzes.filter(q => q.topicId === topicId);

  // Состояния для редактирования
  const [editingQ, setEditingQ] = useState<string | null>(null);
  const [draftPrompt, setDraftPrompt] = useState('');
  const [draftOptions, setDraftOptions] = useState<string[]>([]);
  const [draftCorrect, setDraftCorrect] = useState(0);
  const [draftMediaUrl, setDraftMediaUrl] = useState('');

  if (!topic) return <div className="p-10 text-center">Тема не найдена</div>;

  const startEdit = (q: Question) => {
    setEditingQ(q.id);
    setDraftPrompt(q.prompt);
    setDraftOptions([...q.options]);
    setDraftCorrect(q.correctOptionIndex);
    setDraftMediaUrl(q.mediaUrl || '');
  };

  const saveEdit = (quizId: string, qId: string) => {
    updateQuestion(quizId, qId, {
      prompt: draftPrompt,
      options: draftOptions,
      correctOptionIndex: draftCorrect,
      mediaUrl: draftMediaUrl.trim() || undefined, // Сохраняем картинку
    });
    setEditingQ(null);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* ЗАГОЛОВОК ТЕМЫ И ИСХОДНЫЕ МАТЕРИАЛЫ */}
      <div className="card bg-indigo-50 border-indigo-100 shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-start gap-4">
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-slate-900">{topic.title}</h1>
            <p className="text-sm text-slate-700 mt-2 line-clamp-3" title="Исходный материал (экстракт статьи)">
              {topic.description}
            </p>
          </div>
          <a 
            href={topic.sourceUrl} 
            target="_blank" 
            rel="noreferrer" 
            className="btn-secondary text-xs whitespace-nowrap bg-white shrink-0"
          >
            <ExternalLink size={14} /> Открыть статью
          </a>
        </div>
        
        {/* ПОКАЗАТЕЛИ ПОПУЛЯРНОСТИ */}
        <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-slate-600 bg-white p-3 rounded-lg border border-indigo-100 shadow-sm">
          <span title="Оценка на основе частоты просмотров страницы в Википедии за последнюю неделю">
            🔥 Популярность: <b>{topic.popularityScore}/100</b>
          </span>
          <span>👁 Просмотры (7д): <b>{topic.popularityDetails.views7d.toLocaleString('ru-RU')}</b></span>
          <span className="text-xs italic text-slate-400 ml-auto">(Данные из API Викимедиа)</span>
        </div>
      </div>

      {/* СПИСОК ОПРОСНИКОВ */}
      <div className="grid gap-8">
        {topicQuizzes.map((quiz, index) => (
          <div key={quiz.id} className="card shadow-sm border-slate-200">
            {/* Шапка опросника */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b border-slate-100 gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                  <span className="text-indigo-600 bg-indigo-50 w-8 h-8 rounded-full flex items-center justify-center text-sm">
                    {index + 1}
                  </span>
                  {quiz.title}
                </h2>
                <p className="text-sm text-slate-500 mt-1">{quiz.description}</p>
              </div>
              
              <div className="flex flex-wrap items-center gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  quiz.status === 'ready' ? 'bg-green-100 text-green-700' : 
                  quiz.status === 'generated' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
                }`}>
                  {quiz.status === 'ready' ? 'Готов к публикации' : quiz.status === 'generated' ? 'Сгенерирован' : 'Есть правки'}
                </span>
                <button 
                  onClick={() => markQuizReady(quiz.id)}
                  disabled={quiz.status === 'ready'}
                  className="btn-secondary text-xs px-3 py-1.5 bg-white"
                  title="Отметить все вопросы как проверенные"
                >
                  <CheckCircle size={14} /> Одобрить
                </button>
                <Link to={`/play/${quiz.id}`} className="btn-primary text-xs px-3 py-1.5">
                  <Play size={14} /> Пройти
                </Link>
              </div>
            </div>

            {/* Список вопросов */}
            <div className="mt-4 space-y-6">
              {quiz.questions.map((q, qIdx) => (
                <div key={q.id} className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                  {editingQ === q.id ? (
                    /* --- РЕЖИМ РЕДАКТИРОВАНИЯ --- */
                    <div className="space-y-4 animate-in fade-in">
                      <div>
                        <label className="text-xs font-semibold text-slate-500 uppercase">Текст вопроса</label>
                        <textarea 
                          value={draftPrompt}
                          onChange={(e) => setDraftPrompt(e.target.value)}
                          className="w-full mt-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-y min-h-[80px]"
                          rows={4}
                        />
                      </div>

                      {/* Редактирование картинки */}
                      {q.mechanic === 'image_mcq' && (
                        <div>
                          <label className="text-xs font-semibold text-slate-500 uppercase flex items-center gap-2">
                            <ImageIcon size={14} /> URL картинки (медиа)
                          </label>
                          <input 
                            type="text"
                            value={draftMediaUrl}
                            onChange={(e) => setDraftMediaUrl(e.target.value)}
                            className="input mt-1 bg-white"
                            placeholder="https://upload.wikimedia.org/..."
                          />
                          {draftMediaUrl && (
                            <div className="mt-2 p-2 bg-white rounded border border-slate-200 flex justify-center">
                              <img 
                                src={draftMediaUrl} 
                                alt="Превью" 
                                className="max-h-32 object-contain rounded" 
                                onError={(e) => (e.target as HTMLImageElement).src = 'https://placehold.co/400x200/e2e8f0/64748b?text=Ошибка+URL'} 
                              />
                            </div>
                          )}
                        </div>
                      )}

                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-500 uppercase">Варианты ответов (отметьте правильный)</label>
                        {draftOptions.map((opt, i) => (
                          <div key={i} className="flex items-center gap-2">
                            <input 
                              type="radio" 
                              name={`correct-${q.id}`} 
                              checked={draftCorrect === i} 
                              onChange={() => setDraftCorrect(i)}
                              className="w-4 h-4 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                            />
                            <input 
                              value={opt}
                              onChange={(e) => {
                                const newOpts = [...draftOptions];
                                newOpts[i] = e.target.value;
                                setDraftOptions(newOpts);
                              }}
                              className="input py-1.5 bg-white"
                            />
                          </div>
                        ))}
                      </div>

                      <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                        <button onClick={() => setEditingQ(null)} className="btn-secondary text-sm py-1.5">Отмена</button>
                        <button onClick={() => saveEdit(quiz.id, q.id)} className="btn-primary text-sm py-1.5">
                          <Save size={16} /> Сохранить
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* --- РЕЖИМ ПРОСМОТРА --- */
                    <div>
                      <div className="flex justify-between items-start gap-4">
                        <h3 className="font-semibold text-slate-800 text-lg leading-snug">
                          {qIdx + 1}. {q.prompt}
                        </h3>
                        <button 
                          onClick={() => startEdit(q)} 
                          className="text-slate-400 hover:text-indigo-600 p-1 bg-white rounded shadow-sm border border-slate-200 shrink-0" 
                          title="Редактировать вопрос"
                        >
                          <Edit3 size={16} />
                        </button>
                      </div>

                      {/* Блок отображения картинки */}
                      {q.mechanic === 'image_mcq' && (
                        <div className="mt-3 flex flex-col items-center justify-center bg-white p-4 rounded-lg border border-slate-200 min-h-[150px]">
                          {q.mediaUrl ? (
                            <img 
                              src={q.mediaUrl} 
                              alt="Медиа" 
                              className="max-h-48 object-contain rounded" 
                              onError={(e) => (e.target as HTMLImageElement).src = 'https://placehold.co/600x400/e2e8f0/64748b?text=Ошибка+загрузки'} 
                            />
                          ) : (
                            <span className="text-sm text-slate-400 italic text-center">
                              Картинка не загрузилась при генерации. <br/> Нажмите на карандаш, чтобы добавить URL вручную.
                            </span>
                          )}
                        </div>
                      )}
                      
                      {/* Варианты ответов */}
                      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, i) => (
                          <div key={i} className={`px-3 py-2 rounded-md text-sm border flex items-center justify-between ${
                            i === q.correctOptionIndex 
                              ? 'bg-green-50 border-green-300 text-green-900 font-medium' 
                              : 'bg-white border-slate-200 text-slate-600'
                          }`}>
                            <span>{opt}</span>
                            {i === q.correctOptionIndex && <CheckCircle size={16} className="text-green-600 shrink-0" />}
                          </div>
                        ))}
                      </div>

                      {/* ТРАССИРОВКА ИСТОЧНИКА (Связь вопроса с материалом) */}
                      <div className="mt-4 pt-3 border-t border-slate-200 text-xs text-slate-500">
                        <p className="mb-1 flex items-center gap-1">
                          <b>Источник факта:</b> 
                          <a 
                            href={q.sourceRefs[0]?.url} 
                            target="_blank" 
                            rel="noreferrer" 
                            className="text-indigo-600 hover:underline truncate max-w-[300px]"
                            title={q.sourceRefs[0]?.url}
                          >
                            {q.sourceRefs[0]?.title}
                          </a>
                        </p>
                        {q.sourceRefs[0]?.snippet && (
                          <p className="italic bg-white p-2 rounded border border-slate-100 mt-1 line-clamp-2">
                            "{q.sourceRefs[0].snippet}"
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}