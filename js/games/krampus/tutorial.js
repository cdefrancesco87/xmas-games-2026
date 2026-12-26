// La Notte dei Krampus: scene delle regole, disegnate in funzione del tempo

const SHOT_SPEED = 270;
const DEMO_FOE_Y = 222;

const ease = (k) => k * k * (3 - 2 * k);

function drawKrampusField() {
  drawBackdrop(waveBackgrounds[0]);
  drawFlakes();
}

const demoFoe = (x, fur, y = DEMO_FOE_Y) =>
  drawSprite(minionSprites[fur][Math.floor(Date.now() / 450) % 2], x - 15, y);

const demoSled = (x) => drawSprite(SANTA, x - 21, SLED_Y - 1);

function demoShot(x, y, big) {
  glow(x, y, big ? 18 : 11, big ? 'rgba(255,60,70,.55)' : 'rgba(120,255,150,.35)');
  if (big) drawSprite(RED_GIFT, x - 10, y - 11);
  else drawSprite(GIFT, x - 7, y - 8);
}

/** Scoppio di durata 0.4 secondi; age negativo = non ancora avvenuto */
function demoBurst(x, y, age, color, size = 26) {
  if (age < 0 || age > 0.4) return;
  for (let i = 0; i < 12; i++) {
    const r = size * (0.3 + (i % 3) * 0.35) * (age / 0.4);
    box(
      i % 4 ? color : '#fff',
      Math.round(x + Math.cos(i * 0.52) * r),
      Math.round(y + Math.sin(i * 0.52) * r),
      3,
      3,
    );
  }
}

function demoFireball(x, y) {
  glow(x, y, 12, 'rgba(255,120,30,.55)');
  drawSprite(FIRE[Math.floor(Date.now() / 90) % 2], x - 6, y - 14);
}

/** Lancio dalla slitta: dice dov'è, e se ha già raggiunto la quota end */
function demoFlight(time, start, end) {
  const y = SLED_Y - 6 - SHOT_SPEED * (time - start);
  return { y, flying: time >= start && y > end, hitAge: time - start - (SLED_Y - 6 - end) / SHOT_SPEED };
}

const demoWall = (missing = () => false) => {
  const blocks = [];
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 9; col++) {
      const cut = (row === 0 && (col < 2 || col > 6)) || (row === 4 && col > 2 && col < 6);
      if (!cut && !missing(col, row)) blocks.push({ x: 105 + col * 4, y: 300 + row * 4 });
    }
  }
  return blocks;
};

const KRAMPUS_DEMOS = [
  {
    length: 4,
    draw(time) {
      const stops = [80, 160, 240];
      const step = Math.min(2, Math.floor(time / 1.15));
      const k = clamp((time - step * 1.15) / 0.5, 0, 1);
      const x = step ? stops[step - 1] + (stops[step] - stops[step - 1]) * ease(k) : 40 + 40 * ease(k);
      drawKrampusField();
      stops.forEach((stop, i) => {
        const shot = demoFlight(time, i * 1.15 + 0.55, DEMO_FOE_Y + 24);
        if (shot.hitAge < 0) demoFoe(stop, i);
        if (shot.flying) demoShot(stop, shot.y);
        demoBurst(stop, DEMO_FOE_Y + 12, shot.hitAge, '#ffd23f');
      });
      demoSled(x);
    },
  },
  {
    length: 4,
    draw(time) {
      const fallTo = (start) => 236 + 120 * (time - start);
      const wallHit = (300 - 236) / 120 + 0.2;
      drawKrampusField();
      demoFoe(123, 0);
      demoFoe(240, 1);
      drawWalls(demoWall((col, row) => time > wallHit && row < 2 && col > 2 && col < 6));
      if (time > 0.2 && time < wallHit) demoFireball(123, fallTo(0.2));
      demoBurst(123, 304, time - wallHit, '#eef3ff', 16);

      // Poi la slitta esce allo scoperto e spegne una palla di fuoco
      demoSled(123 + 117 * ease(clamp((time - 1.3) / 0.7, 0, 1)));
      const meet = 2.62;
      if (time > 1.9 && time < meet) demoFireball(240, fallTo(1.9));
      const shotY = SLED_Y - 6 - SHOT_SPEED * (time - (meet - 0.1));
      if (time > meet - 0.1 && time < meet) demoShot(240, shotY);
      demoBurst(240, fallTo(1.9 - (time - meet)), time - meet, '#ff8a1e');
    },
  },
  {
    length: 6,
    draw(time) {
      const sway = (start) => Math.sin((time - start) * 2.5) * 12;
      drawKrampusField();
      const shielded = time > 1.8 && time < 4;
      const powered = time > 3.6;
      if (time < 1.8) {
        glow(110 + sway(0), 230 + time * 68, 20, 'rgba(255,220,90,.6)');
        drawSprite(COOKIE, 100 + sway(0), 220 + time * 68);
      }
      if (time > 1.6 && time < 3.6) {
        glow(200 + sway(1.6), 230 + (time - 1.6) * 62, 20, 'rgba(255,60,70,.7)');
        drawSprite(RED_GIFT, 190 + sway(1.6), 219 + (time - 1.6) * 62);
      }
      const x = 110 + 90 * ease(clamp((time - 2.3) / 1, 0, 1));
      demoSled(x);
      if (shielded) drawShield(x - 16);

      const reindeerX = 330 - (time - 3.6) * 90;
      const shot = demoFlight(time, 4.55, 240);
      if (powered && shot.hitAge < 0) {
        drawSprite(REINDEER[Math.floor(Date.now() / 120) % 2], reindeerX, 218);
      }
      if (shot.flying) demoShot(200, shot.y, true);
      demoBurst(200, 232, shot.hitAge, '#3fe08a');
      if (shot.hitAge > 0) {
        drawSprite(HEART, 194, 232 - shot.hitAge * 12);
        text('+1', 242 - shot.hitAge * 12, 14, '#ff8088', 210, 'left');
      }
    },
  },
  {
    length: 5,
    draw(time) {
      drawKrampusField();
      const bombStart = 2.9;
      const bombY = SLED_Y - 18 - 220 * (time - bombStart);
      const boomAge = time - bombStart - (SLED_Y - 18 - 262) / 220;
      if (boomAge < 0) {
        for (let i = 0; i < 6; i++) demoFoe(60 + i * 40, i % 5);
      }
      demoSled(160);
      if (time < bombStart) {
        const hits = Math.min(BOMB_HITS, 1 + Math.floor(time * 12));
        const m = COMBO.find(([count]) => hits >= count)?.[1] || 1;
        text(tr('hits', hits), 286, 18, '#fff', 88);
        text(`×${m}`, 316, 26, '#ffd23f', 88);
        const ready = hits === BOMB_HITS;
        text(
          ready ? trInput('bombReady') : tr('bombCharge', hits, BOMB_HITS),
          300,
          15,
          ready ? '#3fe08a' : '#cdd9ff',
          226,
        );
      } else if (boomAge < 0) {
        glow(160, bombY, 26, 'rgba(255,170,40,.7)');
        drawSprite(BOMB, 150, bombY - 12);
      }
      for (let i = 0; i < 6; i++) {
        demoBurst(60 + i * 40, DEMO_FOE_Y + 14, boomAge, i % 2 ? '#ff8a1e' : '#ffd23f', 34);
      }
      if (boomAge > 0 && boomAge < 0.3) cover(`rgba(255,240,200,${(0.3 - boomAge) * 1.6})`);
    },
  },
];
