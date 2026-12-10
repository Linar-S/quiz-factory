
import { Topic } from '../types';

const WIKI_API = 'https://ru.wikipedia.org/w/api.php';
const PAGEVIEWS_API = 'https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/ru.wikipedia/all-access/user';

// Вспомогательная функция для форматирования даты в формат YYYYMMDD
function formatDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

export async function fetchTopicData(query: string): Promise<Partial<Topic> & { _rawText?: string; _imageUrl?: string }> {
  try {
    // 1. Ищем статью
    const searchRes = await fetch(`${WIKI_API}?action=query&list=search&srsearch=${encodeURIComponent(query)}&utf8=&format=json&origin=*`);
    const searchData = await searchRes.json();
    
    if (!searchData.query.search.length) throw new Error('Тема не найдена в Википедии');

    const pageId = searchData.query.search[0].pageid;
    const title = searchData.query.search[0].title;

    // 2. Получаем текст и картинку
    const pageRes = await fetch(`${WIKI_API}?action=query&prop=extracts|pageimages&explaintext=1&pithumbsize=600&pageids=${pageId}&format=json&origin=*`);
    const pageData = await pageRes.json();
    const extract = pageData.query.pages[pageId].extract || '';
    const imageUrl = pageData.query.pages[pageId].thumbnail?.source || '';

    // 3. Получаем реальную статистику просмотров за 7 дней
    let views7d = 0;
    try {
      const end = new Date();
      const start = new Date();
      start.setDate(end.getDate() - 7); // Отнимаем 7 дней

      const startStr = formatDate(start);
      const endStr = formatDate(end);
      
      // Запрос к API статистики Викимедиа
      const viewsRes = await fetch(`${PAGEVIEWS_API}/${encodeURIComponent(title)}/daily/${startStr}/${endStr}`);
      
      if (viewsRes.ok) {
        const viewsData = await viewsRes.json();
        if (viewsData.items && viewsData.items.length > 0) {
          // Суммируем просмотры за все дни
          views7d = viewsData.items.reduce((acc: number, item: any) => acc + (item.views || 0), 0);
        }
      }
    } catch (e) {
      console.warn('Не удалось загрузить статистику просмотров', e);
    }

    // 4. Высчитываем "Популярность" по логарифмической шкале (от 0 до 100)
    // 100 000 просмотров ~ 100 баллов, 10 000 ~ 80 баллов, 1 000 ~ 60 баллов
    let popularityScore = 0;
    if (views7d > 0) {
      // Формула: логарифм по основанию 10, умноженный на 20 (чтобы 100к давало ~100)
      popularityScore = Math.min(100, Math.round(Math.log10(views7d + 1) * 20));
    }

    return {
      title,
      description: extract.slice(0, 300) + '...',
      popularityScore,
      popularityDetails: { 
        views7d: views7d, 
        trend: 1.0 // Для тренда нужен отдельный запрос за предыдущую неделю, пока ставим 1.0
      },
      sourceUrl: `https://ru.wikipedia.org/?curid=${pageId}`,
      _rawText: extract,
      _imageUrl: imageUrl,
    };
  } catch (error) {
    console.error('Ошибка загрузки данных', error);
    throw error;
  }
}