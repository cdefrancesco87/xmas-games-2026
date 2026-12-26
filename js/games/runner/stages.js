// Caccia ai Regali: i cinque stage, dal villaggio al covo dei Krampus. I nomi sono in i18n.js

// speed = profondità percorsa al secondo, gap = distanza tra due file di ostacoli,
// pairs = probabilità di due corsie occupate accanto a quella libera, triples = di tutte e tre (superabili)
const STAGES = [
  {
    length: 150,
    speed: 2.3,
    gap: 3.5,
    pairs: 0.3,
    triples: 0,
    songs: ['jingle', 'deck'],
    sky: ['#070716', '#0c0d26', '#131638', '#1b2049', '#262c5c'],
    moon: ['#d9c98a', '#f3e8b4', '#c0ad6c'],
    stars: '#dfe7ff',
    trees: '#0e1a2c',
    field: ['#c3d2f2', '#b3c4ea'],
    road: ['#eef3ff', '#dbe5fb'],
    rail: '#7488c4',
    seam: '#8fa6dc',
    low: [drawLog],
    high: [drawSnowyBeam],
    full: [krampusProp(1), krampusProp(2)],
    sides: [
      {
        every: 1.5,
        x: 2.5,
        size: 190,
        draw: [houseProp(['#5b3348', '#3a2032']), houseProp(['#473a63', '#2c2444'])],
      },
      { every: 1.5, x: 1.78, size: 120, shift: 0.7, draw: [drawLamp] },
      {
        every: 0.9,
        x: 4.6,
        size: 170,
        shift: 0.3,
        rows: 6,
        spread: 1.5,
        draw: [pineProp(['#1c5138', '#0f3324', '#e6edff'])],
      },
    ],
    arch: archProp('#2f8f4e'),
  },
  {
    length: 170,
    speed: 2.6,
    gap: 3.3,
    pairs: 0.4,
    triples: 0.1,
    songs: ['tannenbaum', 'wenceslas'],
    sky: ['#04110f', '#071d1c', '#0b2c2b', '#11403c', '#1a5750'],
    moon: ['#a9d6c4', '#dff7ea', '#83b7a3'],
    stars: '#dff7ea',
    trees: '#06201d',
    field: ['#9fcfc6', '#8fc2b8'],
    road: ['#e2f7f1', '#c9ebe3'],
    rail: '#3f8f86',
    seam: '#74b3aa',
    aurora: ['#1f7a68', '#2a9a7e'],
    low: [drawLog, drawIceShards],
    high: [drawIcyBeam],
    full: [krampusProp(3), krampusProp(4), [drawIceBlock]],
    sides: [
      {
        every: 0.8,
        x: 3.2,
        size: 230,
        rows: 7,
        spread: 1.4,
        draw: [pineProp(['#17614f', '#0c3a31', '#e2f7f1'])],
      },
      { every: 0.8, x: 2.15, size: 180, shift: 0.4, draw: [pineProp(['#1f7a62', '#10493d', '#f0fffa'])] },
    ],
    arch: archProp('#3563b8'),
  },
  {
    length: 185,
    speed: 2.85,
    gap: 3.15,
    pairs: 0.5,
    triples: 0.2,
    songs: ['joy', 'deck'],
    sky: ['#150a2a', '#2a1446', '#4a2158', '#8a3a62', '#d0665c'],
    moon: ['#f2b26e', '#ffe2a8', '#d98a54'],
    stars: '#ffd9c0',
    trees: '#2a1030',
    field: ['#e3b3c4', '#d6a0b6'],
    road: ['#ffeceb', '#f8d3da'],
    rail: '#a0557c',
    seam: '#cf8ba4',
    low: [drawCandyHurdle, drawIceShards],
    high: [drawSnowyBeam, drawIcyBeam],
    full: [krampusProp(4), krampusProp(0), [drawEvilSnowman]],
    sides: [
      { every: 1.5, x: 1.78, size: 120, shift: 0.7, draw: [drawLamp] },
      {
        every: 1,
        x: 2.7,
        size: 200,
        shift: 0.3,
        rows: 7,
        spread: 1.5,
        draw: [pineProp(['#6a3a70', '#42204e', '#ffd9dc']), pineProp(['#553066', '#351a45', '#ffc4cc'])],
      },
    ],
    arch: archProp('#c23a80'),
  },
  {
    length: 200,
    speed: 3.1,
    gap: 3,
    pairs: 0.58,
    triples: 0.28,
    songs: ['carol', 'godrest'],
    sky: ['#07030f', '#0e0720', '#170c33', '#221247', '#2f1a5c'],
    stars: '#c58aff',
    trees: '#120828',
    field: ['#3b2c66', '#33265b'],
    road: ['#a79fd6', '#958cc8'],
    rail: '#2a1c55',
    seam: '#6458a0',
    cave: ['#1c0f3a', '#2c1a55', '#b06af0'],
    low: [drawCrystals],
    high: [drawCrystalBeam],
    full: [krampusProp(1), krampusProp(3), [drawCrystalBlock]],
    sides: [
      { every: 1.6, x: 1.85, size: 110, shift: 0.5, draw: [drawCrystalBlock] },
      {
        every: 0.9,
        x: 2.8,
        size: 210,
        rows: 7,
        spread: 1.6,
        draw: [rockProp(['#35245f', '#1f1340', '#57409a'])],
      },
    ],
    arch: archProp('#7d42ac'),
  },
  {
    length: 215,
    speed: 3.3,
    gap: 2.9,
    pairs: 0.65,
    triples: 0.35,
    songs: ['king'],
    sky: ['#120306', '#22060b', '#3a0a10', '#5c1114', '#8a2214'],
    moon: ['#c23a24', '#f2603a', '#8f1f16'],
    stars: '#ff9a4a',
    trees: '#1a0508',
    field: ['#4a2a34', '#41232c'],
    road: ['#8b6f78', '#7a5f69'],
    rail: '#2a1018',
    seam: '#4d333d',
    volcano: true,
    low: [drawSpikes],
    high: [drawChainedBeam],
    full: [krampusProp(0), krampusProp(2), krampusProp(1)],
    sides: [
      {
        every: 0.9,
        x: 2.7,
        size: 200,
        rows: 7,
        spread: 1.6,
        draw: [rockProp(['#4d2430', '#2a1018', '#7a4150'])],
      },
      { every: 1.8, x: 1.78, size: 100, shift: 0.5, draw: [drawTorch] },
    ],
    arch: archProp('#c2222f'),
  },
];

/** Soffitto di roccia con stalattiti e cristalli che spuntano */
function drawCaveRoof([rock, edge, crystal], random) {
  for (const [color, reach] of [
    [edge, 62],
    [rock, 44],
  ]) {
    box(color, 0, 0, W, 14);
    for (let x = -10; x < W; x += 22) {
      facet(`${x} 13L${x + 26} 13L${x + 11 + random() * 6} ${18 + random() * reach}`, color, 0);
    }
  }
  for (let x = 12; x < W; x += 38) {
    const h = 12 + random() * 16;
    facet(`${x} 12L${x + 9} 12L${x + 4} ${12 + h}`, crystal, 1.4);
  }
}

/** Parte fissa della scena: cielo, luna e orizzonte */
function drawSkyline(s, main) {
  const random = randomFrom(9);
  drawSkyBands(s.sky, 36);
  for (let i = 0; i < 50; i++) box(s.stars, Math.floor(random() * W), Math.floor(random() * 130), 1, 1);
  if (s.aurora) {
    s.aurora.forEach((color, i) => {
      const y = 52 + i * 18;
      facet(
        `-5 ${y + 20}L50 ${y}L110 ${y + 16}L170 ${y - 4}L240 ${y + 14}L325 ${y - 6}L325 ${y + 8}L240 ${y + 30}` +
          `L170 ${y + 8}L110 ${y + 32}L50 ${y + 12}L-5 ${y + 34}`,
        color,
        0,
      );
    });
  }
  if (s.cave) drawCaveRoof(s.cave, random);
  if (main && s.moon) {
    drawMoon(250, 66, 27, s.moon);
    facet('196 74L222 68L240 72L268 66L304 74L270 79L236 81', s.sky[2], 0);
  }
  if (s.volcano) {
    const lava = ['#2a0a10', '#1c0509', '#ff7a1e', '#b8400c'];
    drawPeak(48, 168, 70, 76, lava);
    drawPeak(132, 168, 60, 46, lava);
    drawPeak(268, 168, 84, 92, lava);
  }
  const width = s.volcano ? 17 : 11;
  for (let x = -6; x < 330; x += width) {
    const top = (s.volcano ? 148 : 140) + random() * 10;
    facet(`${x} 168L${x + 7} ${top}L${x + width + 3} 168`, s.trees, 0);
  }
}

const SKYLINES = STAGES.map((s) => ({
  image: lazy(() => pixel(W, 170, () => drawSkyline(s, true), 4)),
  tile: lazy(() => pixel(W, 170, () => drawSkyline(s, false), 4)),
}));
