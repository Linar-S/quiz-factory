
import { useApp } from '../context/AppContext';
import { RotateCcw, AlertTriangle, TrendingUp, CheckCircle } from 'lucide-react';

export default function AdaptationPage() {
  const { playerProfile, editorProfile, resetAdaptation, resetAll } = useApp();

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="card">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Параметры адаптации</h1>
        <p className="text-slate-600 text-sm mb-4">
          Система меняет сложность и веса на основе твоих действий. Состояние хранится в localStorage.
        </p>
        <div className="flex flex-wrap gap-3">
          <button onClick={resetAdaptation} className="btn-secondary text-amber-700 border-amber-300 hover:bg-amber-50">
            <RotateCcw size={16} /> Сбросить адаптацию
          </button>
          <button onClick={resetAll} className="btn-secondary text-red-700 border-red-300 hover:bg-red-50">
            <AlertTriangle size={16} /> Удалить всё (включая темы)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* ПРОФИЛЬ ИГРОКА */}
        <div className="card">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <TrendingUp className="text-indigo-600" size={20} /> Профиль Игрока
          </h2>
          
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Сдвиг сложности по механикам</p>
              <div className="space-y-2">
                {Object.entries(playerProfile.difficultyBiasByMechanic).map(([mech, bias]) => (
                  <div key={mech} className="flex justify-between items-center bg-slate-50 p-2 rounded">
                    <span className="text-sm font-medium">{mech === 'text_mcq' ? 'Текст' : 'Картинки'}</span>
                    <span className={`text-sm font-bold ${bias > 0 ? 'text-green-600' : bias < 0 ? 'text-red-600' : 'text-slate-600'}`}>
                      {bias > 0 ? '+' : ''}{bias.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Последние сигналы</p>
              {playerProfile.recentSignals.length === 0 ? (
                <p className="text-sm text-slate-400 italic">Нет данных. Пройди опросник.</p>
              ) : (
                <ul className="text-xs space-y-1 bg-slate-50 p-2 rounded border border-slate-100">
                  {playerProfile.recentSignals.map((sig, i) => (
                    <li key={i} className="text-slate-600 border-b border-slate-200 last:border-0 py-1">{sig}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* ПРОФИЛЬ РЕДАКТОРА */}
        <div className="card">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <CheckCircle className="text-emerald-600" size={20} /> Профиль Редактора
          </h2>
          
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Веса шаблонов (влияет на генерацию)</p>
              <div className="space-y-2">
                {Object.entries(editorProfile.templateWeights).map(([mech, weight]) => (
                  <div key={mech} className="flex justify-between items-center bg-slate-50 p-2 rounded">
                    <span className="text-sm font-medium">{mech === 'text_mcq' ? 'Текстовые' : 'Медиа'}</span>
                    <span className="text-sm font-bold text-indigo-600">x{weight.toFixed(1)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-50 p-3 rounded border border-slate-100">
              <p className="text-sm">Отредактировано вопросов: <b>{editorProfile.editedCount}</b></p>
              <p className="text-sm mt-1">Подтверждено фактов: <b>{editorProfile.verifiedCount}</b></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}