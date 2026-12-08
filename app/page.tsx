'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, BookOpen, Bookmark, Check, ChevronRight, GraduationCap, Home, Languages, Lightbulb, Search, Sparkles, Volume2, UserRound, X } from 'lucide-react';

type Tab = 'translate' | 'learn' | 'dictionary' | 'profile';
const words = [
  { ba:'һаумы', ru:'здравствуй', type:'приветствие' },
  { ba:'рәхмәт', ru:'спасибо', type:'вежливость' },
  { ba:'эйе', ru:'да', type:'частица' },
  { ba:'юҡ', ru:'нет', type:'частица' },
  { ba:'һау бул', ru:'до свидания', type:'приветствие' },
  { ba:'һәйбәт', ru:'хорошо', type:'прилагательное' },
  { ba:'дуҫ', ru:'друг', type:'существительное' },
  { ba:'китап', ru:'книга', type:'существительное' },
  { ba:'һыу', ru:'вода', type:'существительное' },
  { ba:'өй', ru:'дом', type:'существительное' },
  { ba:'мин', ru:'я', type:'местоимение' },
  { ba:'һин', ru:'ты', type:'местоимение' },
];
const lessons = [
  { title:'Приветствия и знакомство', level:'A1 · Урок 1', desc:'Поздороваться, попрощаться и представиться', words:['Һаумы! — Здравствуй!','Минең исемем ... — Меня зовут ...','Һау бул! — До свидания!'] },
  { title:'Вежливые слова', level:'A1 · Урок 2', desc:'Спасибо, пожалуйста и простые ответы', words:['Рәхмәт — Спасибо','Зинһар — Пожалуйста','Ғәфү итегеҙ — Извините'] },
  { title:'Люди и семья', level:'A1 · Урок 3', desc:'Названия близких и знакомых', words:['әсәй — мама','атай — папа','дуҫ — друг'] },
];

export default function HomePage() {
  const [tab,setTab] = useState<Tab>('translate');
  const [direction,setDirection] = useState<'ru-ba'|'ba-ru'>('ru-ba');
  const [source,setSource] = useState('Привет! Как дела?');
  const [translation,setTranslation] = useState('');
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [query,setQuery] = useState('');
  const [saved,setSaved] = useState<string[]>([]);
  const [done,setDone] = useState<number[]>([]);
  const [lesson,setLesson] = useState<number|null>(null);
  const [quiz,setQuiz] = useState('');
  const [quizResult,setQuizResult] = useState('');
  const [telegram,setTelegram] = useState(false);

  useEffect(() => {
    const tg = (window as any).Telegram?.WebApp;
    if (tg) { tg.ready(); tg.expand(); setTelegram(true); }
    try { setSaved(JSON.parse(localStorage.getItem('huzlek-saved') || '[]')); setDone(JSON.parse(localStorage.getItem('huzlek-done') || '[]')); } catch {}
  }, []);
  useEffect(() => { localStorage.setItem('huzlek-saved',JSON.stringify(saved)); },[saved]);
  useEffect(() => { localStorage.setItem('huzlek-done',JSON.stringify(done)); },[done]);

  const filtered = useMemo(() => words.filter(w => (w.ba+' '+w.ru).toLowerCase().includes(query.toLowerCase())),[query]);
  async function translate() {
    if (!source.trim()) return;
    setBusy(true); setError(''); setTranslation('');
    try {
      const res = await fetch('/api/translate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:source,direction})});
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Не удалось выполнить перевод');
      setTranslation(data.translation);
    } catch(e) { setError(e instanceof Error ? e.message : 'Ошибка перевода'); }
    finally { setBusy(false); }
  }
  function toggleSaved(ba:string) { setSaved(s => s.includes(ba) ? s.filter(x=>x!==ba) : [...s,ba]); }
  const progress = Math.round(done.length/lessons.length*100);

  return <main className="app-shell">
    <header className="flex items-center justify-between mb-7">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-white/10 border border-white/20 text-white flex items-center justify-center font-semibold text-xl shadow-[inset_0_1px_0_rgba(255,255,255,.2)] backdrop-blur-xl">Һ</div>
        <div><div className="font-bold text-xl tracking-tight">Һүҙлек</div><div className="text-xs text-[#929292]">Башкирский каждый день</div></div>
      </div>
      <div className="text-[11px] font-medium px-3 py-2 rounded-full glass-chip text-[#d0d0d0]">{telegram ? 'Telegram Mini App' : 'Веб-версия'}</div>
    </header>

    {tab==='translate' && <section>
      <div className="mb-5"><p className="text-sm text-[#bdbdbd] font-semibold mb-1 tracking-wide">Һаумыһығыҙ!</p><h1 className="text-2xl font-bold">Что переведём?</h1><p className="text-sm text-[#929292] mt-1">Переводчик русского и башкирского языков</p></div>
      <div className="panel p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-bold">{direction==='ru-ba'?'Русский':'Башҡортса'}</span>
          <button aria-label="Поменять языки" onClick={()=>{setDirection(d=>d==='ru-ba'?'ba-ru':'ru-ba');setSource(translation);setTranslation('');}} className="p-2 rounded-xl bg-white/10 text-white"><ArrowLeftRight size={18}/></button>
          <span className="text-sm font-bold">{direction==='ru-ba'?'Башҡортса':'Русский'}</span>
        </div>
        <textarea value={source} onChange={e=>setSource(e.target.value)} placeholder="Введите слово или предложение..."/>
        <div className="flex justify-between items-center border-t border-white/10 pt-3">
          <button onClick={()=>setSource('')} className="text-xs text-[#929292]">Очистить</button>
          <button className="primary flex items-center gap-2" onClick={translate} disabled={busy}>{busy?'Переводим...':<><Languages size={17}/> Перевести</>}</button>
        </div>
      </div>
      {(translation || error) && <div className="panel p-4 mt-3">
        <div className="text-xs text-[#929292] mb-2">ПЕРЕВОД</div>
        {translation && <><div className="text-xl font-semibold mb-3">{translation}</div><div className="flex gap-2"><button className="secondary text-sm" onClick={()=>navigator.clipboard?.writeText(translation)}>Копировать</button><button className="secondary text-sm" onClick={()=>{const u=new SpeechSynthesisUtterance(translation);u.lang=direction==='ru-ba'?'ba-RU':'ru-RU';speechSynthesis.speak(u);}}><Volume2 size={15} className="inline mr-1"/>Слушать</button></div></>}
        {error && <p className="text-sm text-amber-700">{error}</p>}
      </div>}
      <div className="mt-6">
        <div className="flex items-center justify-between mb-3"><h2 className="font-bold">Полезные фразы</h2><button className="text-sm text-white" onClick={()=>setTab('dictionary')}>Весь словарь</button></div>
        <div className="grid grid-cols-2 gap-2">{words.slice(0,4).map(w=><button key={w.ba} onClick={()=>{setSource(direction==='ru-ba'?w.ru:w.ba);setTranslation('');}} className="panel p-3 text-left"><div className="font-bold">{direction==='ru-ba'?w.ba:w.ru}</div><div className="text-xs text-[#929292] mt-1">{direction==='ru-ba'?w.ru:w.ba}</div></button>)}</div>
      </div>
      <div className="mt-5 rounded-2xl p-4 panel flex gap-3 items-center"><Sparkles className="text-white shrink-0"/><div><div className="font-bold text-sm">Учите по 5 минут в день</div><div className="text-xs text-[#a0a0a0] mt-1">Короткие уроки помогут запоминать слова постепенно.</div></div><button onClick={()=>setTab('learn')}><ChevronRight/></button></div>
    </section>}

    {tab==='learn' && <section>
      <p className="text-sm text-[#bdbdbd] font-semibold mb-1 tracking-wide">Өйрәнәйек!</p><h1 className="text-2xl font-bold mb-1">Учить башкирский</h1><p className="text-sm text-[#929292] mb-5">Начните с основ и двигайтесь в своём темпе.</p>
      <div className="panel p-4 mb-4"><div className="flex justify-between text-sm mb-2"><b>Ваш прогресс</b><b className="text-white">{progress}%</b></div><div className="h-2 rounded-full bg-white/10 overflow-hidden"><div className="h-full bg-white text-black rounded-full" style={{width:progress+'%'}}/></div><div className="text-xs text-[#929292] mt-2">{done.length} из {lessons.length} уроков завершено</div></div>
      {lesson===null ? <div className="space-y-3">{lessons.map((l,i)=><button key={l.title} onClick={()=>setLesson(i)} className="panel p-4 w-full text-left flex items-center gap-3"><div className="w-11 h-11 rounded-2xl bg-white/10 text-white flex items-center justify-center"><BookOpen/></div><div className="flex-1"><div className="text-xs text-[#bdbdbd] font-semibold">{l.level}</div><div className="font-bold mt-1">{l.title}</div><div className="text-xs text-[#929292] mt-1">{l.desc}</div></div><ChevronRight size={18} className="text-[#929292]"/></button>)}</div> :
      <div className="panel p-4"><button onClick={()=>setLesson(null)} className="text-sm text-white mb-4 flex items-center gap-1"><ArrowLeftRight size={15}/> Все уроки</button><div className="text-xs text-[#bdbdbd] font-semibold">{lessons[lesson].level}</div><h2 className="text-xl font-bold mt-1 mb-4">{lessons[lesson].title}</h2><div className="space-y-3">{lessons[lesson].words.map(w=><div className="bg-white/[0.045] p-3 rounded-xl" key={w}>{w}</div>)}</div><button className="primary w-full mt-5" onClick={()=>{setDone(d=>d.includes(lesson)?d:[...d,lesson]);setLesson(null);}}>Отметить урок завершённым</button></div>}
      <div className="panel p-4 mt-5"><div className="flex items-center gap-2 font-bold mb-2"><Lightbulb size={18} className="text-white"/> Совет</div><p className="text-sm text-[#929292]">Читайте башкирские слова вслух. Это помогает привыкнуть к буквам ә, ө, ү, ҙ, ҡ, ғ, ң, һ.</p></div>
    </section>}

    {tab==='dictionary' && <section>
      <h1 className="text-2xl font-bold mb-1">Словарь</h1><p className="text-sm text-[#929292] mb-4">Базовые слова для ежедневной практики</p>
      <div className="panel px-3 py-2 flex items-center gap-2 mb-4"><Search size={18} className="text-[#929292]"/><input className="outline-none bg-transparent flex-1 text-sm py-1" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Найти слово или перевод..."/>{query&&<button onClick={()=>setQuery('')}><X size={16}/></button>}</div>
      <div className="space-y-2">{filtered.map(w=><div key={w.ba} className="panel p-3 flex items-center"><div className="flex-1"><div className="font-bold">{w.ba}</div><div className="text-sm text-[#929292]">{w.ru}</div><div className="text-[10px] text-[#929292] mt-1">{w.type}</div></div><button onClick={()=>toggleSaved(w.ba)} className="p-2" aria-label="Сохранить"><Bookmark size={18} fill={saved.includes(w.ba)?'#176b4b':'none'} color="#ffffff"/></button></div>)}</div>
      {filtered.length===0&&<p className="text-sm text-[#929292] text-center py-8">Ничего не найдено.</p>}
    </section>}

    {tab==='profile' && <section>
      <div className="w-16 h-16 rounded-3xl bg-white/10 text-white flex items-center justify-center mb-4"><UserRound size={30}/></div><h1 className="text-2xl font-bold">Ваш прогресс</h1><p className="text-sm text-[#929292] mt-1 mb-5">Учитесь регулярно, понемногу каждый день.</p>
      <div className="grid grid-cols-2 gap-3"><div className="panel p-4"><div className="text-2xl font-bold text-white">{saved.length}</div><div className="text-xs text-[#929292] mt-1">Сохранено слов</div></div><div className="panel p-4"><div className="text-2xl font-bold text-white">{done.length}</div><div className="text-xs text-[#929292] mt-1">Уроков пройдено</div></div></div>
      <div className="panel p-4 mt-3"><div className="font-bold mb-2">Избранные слова</div>{saved.length===0?<p className="text-sm text-[#929292]">Пока пусто. Сохраняйте слова в словаре.</p>:saved.map(w=><div key={w} className="py-2 border-b border-white/10 last:border-0">{w} <span className="text-[#929292]">· {words.find(x=>x.ba===w)?.ru}</span></div>)}</div>
    </section>}

    <nav className="nav">
      <button className={tab==='translate'?'active':''} onClick={()=>{setTab('translate');setLesson(null)}}><Languages size={20}/><span>Перевод</span></button>
      <button className={tab==='learn'?'active':''} onClick={()=>{setTab('learn');setLesson(null)}}><GraduationCap size={20}/><span>Учиться</span></button>
      <button className={tab==='dictionary'?'active':''} onClick={()=>setTab('dictionary')}><BookOpen size={20}/><span>Словарь</span></button>
      <button className={tab==='profile'?'active':''} onClick={()=>setTab('profile')}><UserRound size={20}/><span>Профиль</span></button>
    </nav>
  </main>;
}
