// Данные с действующего сайта azbukaokon.dp.ua (23.12.2026). Перед публикацией подтвердить у компании.
const UP = 'https://azbukaokon.dp.ua/wp-content/uploads/';

// prices: [эконом, оптимальная, премиум]
const BALCONIES = [
  { id: 'b0', img: '2019/06/loggia1.jpg', prices: [15050, 17600, 22110] },
  { id: 'b1', img: '2019/06/g-obrazniy_balkon.jpg', prices: [19020, 22930, 28590] },
  { id: 'b2', img: '2019/06/p-obrazniy_balkon.jpg', prices: [22990, 28240, 35050] },
  { id: 'b3', img: '2019/06/loggia_frantzuzskoe_osteklenie.jpg', prices: [26580, 30000, 40000] },
  { id: 'b4', img: '2019/06/g-obrazniy_balkon_frantzuzskoe_osteklenie.jpg', prices: [26580, 39370, 51890] },
  { id: 'b5', img: '2019/06/p-obrazniy_balkon_frantzuzskoe_osteklenie.jpg', prices: [40700, 48730, 63790] },
];

const work = (name, type) => ({ src: `${UP}2021/03/${name}`, type });
const WORKS = [
  work('IMG_0150.jpg', 'home'), work('IMG_1691-1.jpg', 'home'), work('IMG_2186.jpg', 'home'), work('IMG_5380.jpg', 'home'),
  work('image-11-10-16-12-52.jpeg', 'home'), work('IMG_0793.jpg', 'home'), work('IMG_9616.jpg', 'home'), work('Kirovskoe-ul-Zarechnaya-2.jpg', 'home'),
  work('unnamed.jpg', 'glass'), work('IMG_5284.jpg', 'glass'), work('IMG_1098.jpg', 'glass'), work('Obuhovka-shpross-18-mm-3.jpg', 'glass'),
];

const PROFILES = [
  ['Ecosol-Design 60', 60, 3], ['Ecosol-Design 70', 70, 5], ['Euro-Design 70', 70, 5], ['Synego 80', 80, 6],
];
