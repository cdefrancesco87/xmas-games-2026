// Caccia ai Regali: cosa si incontra per strada. Ogni fila ha i suoi ostacoli e una scia di regali da seguire.

// Il rosso manca apposta: è solo del pacco che raddoppia i punti
const PLAIN_GIFTS = ['green', 'blue', 'purple', 'teal', 'pink'];
const GOLD_GIFT = 'orange';
const GOLD_CHANCE = 0.15;
const GIFT_POINTS = 10;
const GOLD_POINTS = 25;

const BONUS_PAUSE = 14; // secondi tra un bonus e l'altro
const BONUS_TYPES = ['cookie', 'red', 'heart', 'magnet'];

const GIFT_STEP = 0.32; // distanza tra due regali della stessa scia
// Altezza dei regali da prendere saltando: il primo è sopra l'ostacolo, così non lo nasconde a chi arriva
const JUMP_ARC = [88, 88, 64, 40];

// Dove passa la scia, con la sua probabilità
const PATHS = [
  ['free', 0.24], // corsia libera
  ['under', 0.27], // sotto una trave
  ['over', 0.22], // sopra un ostacolo basso
  ['swerve', 0.17], // corsia libera, poi si sposta in quella accanto
  ['zigzag', 0.1], // nessun ostacolo, da una corsia all'altra
];

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const shuffled = (list) =>
  list
    .map((value) => [Math.random(), value])
    .sort((a, b) => a[0] - b[0])
    .map(([, value]) => value);

function pickPath() {
  let k = Math.random();
  return (PATHS.find(([, chance]) => (k -= chance) < 0) || PATHS[0])[0];
}

const road = {
  fillRoad() {
    const s = STAGES[this.stage];
    while (this.nextRow < Math.min(this.ran + VIEW_DEPTH, s.length - 3)) {
      this.addRow(this.nextRow);
      this.nextRow += s.gap * (0.92 + Math.random() * 0.25);
    }
  },

  /** La scia comincia sempre a una corsia al massimo da dove finiva la precedente: si può prendere tutta */
  addRow(pos) {
    const near = LANES.filter((lane) => Math.abs(lane - this.trailLane) <= 1);
    const lane = pick(near);
    const bonus = this.bonusWait <= 0;
    const path = bonus ? 'free' : pickPath();
    if (path === 'zigzag') return this.addZigzag(pos);
    if (path === 'swerve') return this.addSwerve(lane, pos);

    const others = shuffled(LANES.filter((l) => l !== lane));
    if (path === 'under') this.addObstacle(lane, pos, 'high');
    if (path === 'over') this.addObstacle(lane, pos, 'low');
    for (const other of others.slice(0, this.sideObstacles(path))) {
      this.addObstacle(other, pos, pick(['full', 'full', 'low', 'high']));
    }

    this.trailLane = lane;
    if (bonus) this.addBonus(lane, pos);
    else this.addTrail(lane, pos, path === 'over');
  },

  /** Quante delle altre due corsie sono occupate: tutte e tre bloccate solo negli stage difficili */
  sideObstacles(path) {
    const s = STAGES[this.stage];
    if (path === 'under' || path === 'over') return Math.random() < s.triples ? 2 : 1;
    return Math.random() < s.pairs ? 2 : 1;
  },

  addObstacle(lane, pos, type) {
    this.items.push({ type, lane, pos, look: pick(STAGES[this.stage][type]) });
  },

  addGift(lane, pos, lift = 0) {
    const color = Math.random() < GOLD_CHANCE ? GOLD_GIFT : pick(PLAIN_GIFTS);
    this.items.push({ type: 'gift', lane, pos, color, lift });
  },

  /** Fila dritta; over la fa passare in volo sopra un ostacolo basso */
  addTrail(lane, pos, over) {
    if (over) {
      JUMP_ARC.forEach((lift, i) => this.addGift(lane, pos + i * GIFT_STEP, lift));
      return;
    }
    const count = 3 + Math.floor(Math.random() * 4);
    for (let i = 0; i < count; i++) this.addGift(lane, pos + (i - (count - 1) / 2) * GIFT_STEP);
  },

  /** Le due corsie della scia restano libere, così si può cambiare senza rischi; l'ostacolo sta nella terza */
  addSwerve(lane, pos) {
    const target = pick(LANES.filter((l) => Math.abs(l - lane) === 1));
    const third = LANES.find((l) => l !== lane && l !== target);
    this.addObstacle(third, pos, pick(['full', 'low', 'high']));
    for (const step of [-2, -1, 0]) this.addGift(lane, pos + step * GIFT_STEP);
    for (const step of [2, 3]) this.addGift(target, pos + step * GIFT_STEP);
    this.trailLane = target;
  },

  addZigzag(pos) {
    const from = this.trailLane;
    const lanes = from ? [from, 0, -from] : [0, pick([-1, 1]), 0];
    lanes.forEach((lane, i) => {
      for (const step of [-0.5, 0.5]) this.addGift(lane, pos + ((i - 1) * 3 + step) * GIFT_STEP);
    });
    this.trailLane = lanes[2];
  },

  /** I bonus escono a turno, in ordine casuale; il cuore solo se serve */
  addBonus(lane, pos) {
    this.bonusWait = BONUS_PAUSE;
    if (!this.bonusBag.length) this.bonusBag = shuffled(BONUS_TYPES);
    let type = this.bonusBag.pop();
    if (type === 'heart' && this.lives >= MAX_LIVES) type = 'cookie';
    this.items.push({ type, lane, pos });
  },
};
