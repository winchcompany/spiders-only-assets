// Everything the viewer can show. Each model also works by itself: import its file, call build().
const room = (id, title) => ({ id, title, group: 'The room', files: [`models/room/${id}.js`] });
const worn = (id, title) => ({ id, title, group: 'Things to wear', files: [`models/wearables/${id}.js`] });

export const MODELS = [
  {
    id: 'spider',
    title: 'Jumping spider',
    group: 'The spider',
    files: ['spider', 'body', 'fur', 'markings', 'stockings', 'walk'].map((f) => `models/spider/${f}.js`),
  },
  worn('straw-hat', 'Straw hat'),
  worn('mushroom', 'Mushroom'),
  worn('knight-helmet', 'Knight helmet'),
  worn('wizard-hat', 'Wizard hat'),
  worn('crown', 'Crown'),
  worn('disco-ball', 'Disco ball'),
  worn('propeller-cap', 'Propeller cap'),
  worn('banana', 'Banana'),
  worn('traffic-cone', 'Traffic cone'),
  worn('flower', 'Daisy'),
  worn('snail-shell', 'Snail shell'),
  worn('octopus', 'Octopus'),
  worn('jetpack', 'Jetpack'),
  worn('wind-up-key', 'Wind-up key'),
  worn('birthday-cake', 'Birthday cake'),
  worn('lace-parasol', 'Lace parasol'),
  worn('foraging-basket', 'Foraging basket'),
  worn('fairy-wings', 'Fairy wings'),
  room('television', 'Television'),
  room('armchair', 'Armchair'),
  room('table-lamp', 'Table lamp'),
  room('glass-tank', 'Glass tank'),
  room('snow-globe', 'Snow globe'),
  room('telephone', 'Telephone'),
  room('cactus', 'Cactus'),
  room('piggy-bank', 'Piggy bank'),
  room('milk-well', 'Milk well'),
];
