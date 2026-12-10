import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import EditorPage from './pages/EditorPage';
import PlayerPage from './pages/PlayerPage';
import AdaptationPage from './pages/AdaptationPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="topic/:topicId" element={<EditorPage />} />
        <Route path="play/:quizId" element={<PlayerPage />} />
        <Route path="adaptation" element={<AdaptationPage />} />
        <Route path="*" element={<div className="text-center mt-10">Страница не найдена</div>} />
      </Route>
    </Routes>
  );
}

export default App;