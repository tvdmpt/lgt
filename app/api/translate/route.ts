import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { text, direction } = await req.json();
    if (typeof text !== 'string' || !text.trim() || text.length > 5000) {
      return NextResponse.json({ error: 'Введите текст до 5000 символов.' }, { status: 400 });
    }
    const key = process.env.OPENAI_API_KEY;
    if (!key) {
      return NextResponse.json({
        error: 'Переводчик пока не подключён. Добавьте OPENAI_API_KEY в переменные окружения Vercel. Пока доступен учебный словарь.'
      }, { status: 503 });
    }
    const from = direction === 'ba-ru' ? 'башкирского' : 'русского';
    const to = direction === 'ba-ru' ? 'русский' : 'башкирский';
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
        temperature: 0.2,
        messages: [
          { role: 'system', content: `Ты профессиональный переводчик с ${from} на ${to}. Переводи точно и естественно. Для башкирского используй современную литературную норму на кириллице, не подменяй башкирский татарским. Если есть неоднозначность, кратко укажи её после перевода. Верни только перевод и короткое примечание при необходимости.` },
          { role: 'user', content: text }
        ]
      })
    });
    const data = await response.json();
    if (!response.ok) return NextResponse.json({ error: data.error?.message || 'Ошибка сервиса перевода.' }, { status: 502 });
    const translation = data.choices?.[0]?.message?.content?.trim();
    if (!translation) return NextResponse.json({ error: 'Сервис не вернул перевод.' }, { status: 502 });
    return NextResponse.json({ translation });
  } catch {
    return NextResponse.json({ error: 'Не удалось обработать запрос.' }, { status: 500 });
  }
}
