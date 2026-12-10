
import { Question, SourceRef, Topic, QuizMechanic } from '../types';

function cleanText(text: string): string {
  return text
    .replace(/==+[^=]+==+/g, '. ')
    .replace(/Архивная копия от [^ ]+ на Wayback Machine.*?/gi, '')
    .replace(/\(англ\.\)/gi, '')
    .replace(/ISBN \d+X?/gi, '')
    .replace(/\s+/g, ' ');
}

export function generateQuestionsFromText(
  text: string,
  topic: Topic,
  quizId: string,
  mechanic: QuizMechanic,
  count: number = 3,
  imageUrl?: string
): Question[] {
  const questions: Question[] = [];
  const sourceRef: SourceRef = {
    id: `src-${topic.id}`,
    type: 'article',
    title: topic.title,
    url: topic.sourceUrl,
    snippet: text.slice(0, 150) + '...',
  };

  const cleanedText = cleanText(text);
  const sentences = cleanedText.split(/(?<=[.!?])\s+/);
  const blacklist = ['ссылк', 'источник', 'примечани', 'архив', 'категори', 'вики', 'сайт', 'библиотек'];

  // 1. Ищем предложения с годами
  let yearSentences = sentences.filter(s => {
    const lowerS = s.toLowerCase();
    return /\b(19|20)\d{2}\b/.test(s) && !blacklist.some(w => lowerS.includes(w)) && s.length > 40 && s.length < 250;
  });

  // 2. Если годов нет, ищем предложения с числами
  if (yearSentences.length === 0) {
    yearSentences = sentences.filter(s => {
      const lowerS = s.toLowerCase();
      return /\b\d{2,4}\b/.test(s) && !blacklist.some(w => lowerS.includes(w)) && s.length > 40 && s.length < 250;
    });
  }

  // 3. Если и чисел нет, берем просто длинные предложения с именами собственными
  if (yearSentences.length === 0) {
    yearSentences = sentences.filter(s => {
      const lowerS = s.toLowerCase();
      return /[А-ЯЁA-Z][а-яёa-z]{3,}/.test(s) && !blacklist.some(w => lowerS.includes(w)) && s.length > 40 && s.length < 250;
    });
  }

  if (mechanic === 'text_mcq' && yearSentences.length > 0) {
    for (let i = 0; i < Math.min(count, yearSentences.length); i++) {
      const sentence = yearSentences[i];
      
      // Пытаемся найти год или число для пропуска
      const match = sentence.match(/\b(19|20)\d{2}\b/) || sentence.match(/\b\d{2,4}\b/) || sentence.match(/[А-ЯЁA-Z][а-яёa-z]{3,}/);
      
      if (!match) continue;
      const correctAnswer = match[0];
      
      // Генерируем неправильные ответы (если это число - меняем цифры, если слово - берем другие слова из текста)
      let options: string[] = [];
      if (/^\d+$/.test(correctAnswer)) {
        const num = parseInt(correctAnswer, 10);
        options = [correctAnswer, (num - 1).toString(), (num + 2).toString(), (num - 5).toString()];
      } else {
        // Просто берем случайные слова (для прототипа сойдет)
        options = [correctAnswer, 'Другой вариант', 'Неизвестно', 'Ошибка'];
      }
      options.sort(() => Math.random() - 0.5);

      questions.push({
        id: `q-${quizId}-${i}-${Date.now()}`,
        quizId,
        mechanic,
        prompt: `Согласно статье «${topic.title}»: "${sentence.replace(correctAnswer, '___')}"`,
        options,
        correctOptionIndex: options.indexOf(correctAnswer),
        sourceRefs: [sourceRef],
        difficulty: 2,
        status: 'generated',
        originalPrompt: sentence,
      });
    }
  }

  // Механика с картинкой (использует реальное фото из Википедии)
  if (mechanic === 'image_mcq') {
     // Если картинки нет, используем красивую заглушку
     const safeImageUrl = imageUrl || 'https://placehold.co/600x400/e2e8f0/64748b?text=Изображение+не+найдено';

     questions.push({
        id: `q-${quizId}-img-${Date.now()}`,
        quizId,
        mechanic,
        prompt: `Что изображено на картинке?`,
        options: [topic.title, 'Совершенно другой объект', 'Неизвестный предмет', 'Изображение отсутствует'],
        correctOptionIndex: 0,
        sourceRefs: [sourceRef],
        difficulty: 1,
        status: 'generated',
        originalPrompt: 'Угадай по картинке',
        mediaUrl: safeImageUrl
     });
  }

  return questions;
}