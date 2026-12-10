import { Link, Outlet } from 'react-router-dom';

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold text-brand-600">Фабрика опросников</Link>
          <nav className="flex gap-4 text-sm font-medium">
            <Link to="/" className="hover:text-brand-600">Поиск</Link>
            <Link to="/adaptation" className="hover:text-brand-600">Адаптация</Link>
          </nav>
        </div>
      </header>
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8"><Outlet /></main>
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-sm text-slate-500">
        Прототип: Wikipedia API + LocalStorage
      </footer>
    </div>
  );
}