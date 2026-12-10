
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { fetchTopicData } from '../lib/wikipedia';
import { generateQuestionsFromText } from '../lib/generator';
import { Quiz, Topic } from '../types';
import { Search, Loader2, AlertCircle, Trash2 } from 'lucide-react';

export default function HomePage() {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  
  const { topics, addTopicAndQuizzes, deleteTopic } = useApp();

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    setIsLoading(true);
    setError(null);
    
    // Отслеживаем этап для вывода понятной ошибки
    let currentStage = 'Загрузка данных из Википедии';

    try {
      const rawData = await fetchTopicData(query);
      
      currentStage = 'Извлечение текста статьи';
      if (!rawData.title || !rawData._rawText) {
        throw new Error('Статья найдена, но текст пуст');
      }

      currentStage = 'Генерация вопросов';
      const newTopic: Topic = {
        id: `topic-${Date.now()}`, 
        title: rawData.title, 
        description: rawData.description || '',
        popularityScore: rawData.popularityScore || 0, 
        popularityDetails: rawData.popularityDetails || { views7d: 0, trend: 1 },
        sourceUrl: rawData.sourceUrl || '', 
        createdAt: new Date().toISOString(),
      };

      // Создаем 5 опросников
      const q1 = generateQuestionsFromText(rawData._rawText, newTopic, 'quiz1', 'text_mcq', 3);
      const q2 = generateQuestionsFromText(rawData._rawText.slice(300), newTopic, 'quiz2', 'text_mcq', 3);
      const q3 = generateQuestionsFromText(rawData._rawText, newTopic, 'quiz3', 'image_mcq', 1, rawData._imageUrl);
      const q4 = generateQuestionsFromText(rawData._rawText.slice(-300), newTopic, 'quiz4', 'text_mcq', 2);
      const q5 = generateQuestionsFromText(rawData._rawText, newTopic, 'quiz5', 'text_mcq', 2);

      const makeQuiz = (id: string, title: string, desc: string, questions: any): Quiz => ({
        id: `quiz-${id}-${Date.now()}`, topicId: newTopic.id, title, description: desc, questions,
        mechanics: ['text_mcq'], status: 'generated', createdAt: new Date().toISOString()
      });

      addTopicAndQuizzes(newTopic, [
        makeQuiz('1', 'Узнай факты', 'Базовый опросник', q1),
        makeQuiz('2', 'Глубокое погружение', 'Сложные вопросы', q2),
        makeQuiz('3', 'Визуальный тест', 'Угадай по картинке', q3),
        makeQuiz('4', 'Смешанный формат', 'Текст и медиа', q4),
        makeQuiz('5', 'Экспресс-тест', 'Быстрая проверка', q5),
      ]);
      navigate(`/topic/${newTopic.id}`);
      
    } catch (err: any) {
      // Формируем понятную ошибку с указанием этапа
      setError(`Этап "${currentStage}" не завершен: ${err.message || 'Неизвестная ошибка'}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-12 text-center pb-12 animate-in fade-in duration-500">
      <h1 className="text-4xl font-bold text-slate-900 mb-4 tracking-tight">
        Из интернета в викторину
      </h1>
      <p className="text-slate-600 mb-8 text-lg">
        Введите тему (например, <i>"Дюна (фильм, 2021)"</i>), чтобы найти материалы и сгенерировать 5 опросников.
      </p>

      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2 shadow-sm">
        <input 
          type="text" 
          value={query} 
          onChange={(e) => setQuery(e.target.value)} 
          placeholder="Название статьи в Википедии..." 
          className="input flex-1 py-3 text-base" 
          disabled={isLoading} 
        />
        <button 
          type="submit" 
          className="btn-primary py-3 px-6 text-base" 
          disabled={isLoading || !query.trim()}
        >
          {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />} 
          Искать
        </button>
      </form>

      {/* БЛОК ОШИБКИ С ПОВТОРОМ */}
      {error && (
        <div className="mt-6 p-4 bg-red-50 text-red-700 rounded-xl flex flex-col items-start gap-3 text-left border border-red-200">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <p className="text-sm font-medium">{error}</p>
          </div>
          <button 
            onClick={() => handleSearch()} 
            className="btn-secondary text-xs px-3 py-1.5 bg-white border-red-200 text-red-700 hover:bg-red-50"
          >
            Повторить запрос
          </button>
        </div>
      )}

      {/* ПУСТОЕ СОСТОЯНИЕ (Если тем нет) */}
      {topics.length === 0 && !isLoading && !error && (
        <div className="mt-20 text-center text-slate-400 animate-in fade-in">
          <div className="text-7xl mb-4 opacity-50">📭</div>
          <p className="text-lg font-medium text-slate-500">Пока нет загруженных тем</p>
          <p className="text-sm mt-1">Введите название статьи выше, чтобы начать генерацию.</p>
        </div>
      )}

      {/* СПИСОК ТЕМ */}
      {topics.length > 0 && (
        <div className="mt-12 text-left animate-in fade-in duration-500">
          <h2 className="text-lg font-semibold mb-4 text-slate-800">История загрузок:</h2>
          <div className="space-y-3">
            {topics.map(topic => (
              <div 
                key={topic.id} 
                className="card hover:border-indigo-400 hover:shadow-md cursor-pointer transition-all relative group" 
                onClick={() => navigate(`/topic/${topic.id}`)}
              >
                {/* Кнопка удаления */}
                <button 
                  onClick={(e) => {
                    e.stopPropagation(); // Предотвращаем переход в редактор
                    if (window.confirm(`Удалить тему "${topic.title}" и все её опросники?`)) {
                      deleteTopic(topic.id);
                    }
                  }}
                  className="absolute top-4 right-4 p-2 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                  title="Удалить тему"
                >
                  <Trash2 size={18} />
                </button>

                <h3 className="font-bold text-lg pr-10 text-slate-800">{topic.title}</h3>
                <div className="flex items-center gap-4 text-xs text-slate-500 mt-1 mb-2">
                  <span className="bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-medium">
                    🔥 Популярность: {topic.popularityScore}
                  </span>
                  <span>👁 {topic.popularityDetails.views7d.toLocaleString('ru-RU')} просмотров</span>
                </div>
                <p className="text-sm line-clamp-2 text-slate-600 leading-relaxed">{topic.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}