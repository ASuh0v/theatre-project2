export type Play = {
  id: string; title: string; genre: string; age: string; duration: string;
  date: string; time: string; price: number; image: string; description: string; featured?: boolean
}
export const initialPlays: Play[] = [
  { id:'p1', title:'Вишнёвый сад', genre:'Драма', age:'16+', duration:'2 ч 40 мин', date:'18 декабря', time:'19:00', price:1800, image:'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1200&q=85', description:'История о времени, переменах и доме, который невозможно удержать. Классика, звучащая удивительно современно.', featured:true },
  { id:'p2', title:'Мастер и Маргарита', genre:'Мистика', age:'16+', duration:'2 ч 50 мин', date:'20 декабря', time:'18:00', price:2200, image:'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=1200&q=85', description:'Городская фантазия о любви, свободе и цене человеческого выбора.' },
  { id:'p3', title:'Снежная королева', genre:'Сказка', age:'6+', duration:'1 ч 30 мин', date:'22 декабря', time:'12:00', price:900, image:'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1200&q=85', description:'Зимнее приключение о дружбе, смелости и самом сильном волшебстве.' },
  { id:'p4', title:'Три сестры', genre:'Драма', age:'16+', duration:'2 ч 20 мин', date:'24 декабря', time:'19:30', price:1600, image:'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1200&q=85', description:'Тонкая история надежд, близости и мечты о другой жизни.' }
]
export const news = [
  { date:'10 декабря 2026', title:'Открываем декабрьскую афишу', text:'В новом месяце вас ждут любимая классика, семейные спектакли и специальные показы.' },
  { date:'04 декабря 2026', title:'Встреча с артистами после спектакля', text:'Обсудим постановку, сценографию и истории, которые остаются за кулисами.' },
  { date:'28 ноября 2026', title:'Подарочные сертификаты театра', text:'Подарите близким вечер, который станет воспоминанием.' }
]
