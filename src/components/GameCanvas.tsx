import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { INITIAL_LANTERNS, LANDMARKS, SUMMON_DEFS, WORLD_HEIGHT, WORLD_WIDTH, computePlayerStats } from '../game/data';
import { sfx } from '../game/audio';
import type { HudSnapshot, LangCode, PlayerSave, SummonId, ZoneId } from '../game/types';

export interface GameCanvasHandle {
  attack: () => void;
  dash: () => void;
  wave: () => void;
  summon: (id: SummonId) => boolean;
  finisher: () => boolean;
  drinkTea: () => boolean;
  travelToZone: (zoneId: ZoneId) => void;
  respawnBoss: () => void;
  setJoystick: (dx: number, dy: number) => void;
}

interface GameCanvasProps {
  save: PlayerSave;
  lang: LangCode;
  initialZone: ZoneId;
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onReward: (gold: number, xp: number, isRaider?: boolean, isBoss?: boolean) => void;
  onSummonUsed: (id: SummonId) => void;
  onCollectLantern: () => void;
  onGoalScored: () => void;
  onConsumeTea: () => boolean;
  onPlayerVitals: (hp: number, energy: number) => void;
  onZoneChanged: (zoneId: ZoneId) => void;
}

interface Enemy {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  speed: number;
  radius: number;
  isBoss: boolean;
  stateTimer: number;
  attackCooldown: number;
  telegraph: number;
  telegraphX: number;
  telegraphY: number;
  hitFlash: number;
  armorBreak: number;
  homeX: number;
  homeY: number;
  alive: boolean;
}

interface Coin {
  x: number;
  y: number;
  value: number;
  bob: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  big?: boolean;
}

interface Shockwave {
  x: number;
  y: number;
  r: number;
  maxR: number;
  color: string;
  life: number;
  maxLife: number;
  width: number;
}

interface SlashArc {
  x: number;
  y: number;
  angle: number;
  radius: number;
  color: string;
  life: number;
  maxLife: number;
}

interface EnergyWave {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  life: number;
  maxLife: number;
  hitIds: Set<number>;
}

interface Lantern {
  x: number;
  y: number;
  bob: number;
  collected: boolean;
}

interface BallState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  resetTimer: number;
}

interface PalmTree {
  x: number;
  y: number;
  scale: number;
  swayOffset: number;
}

const PALMS: PalmTree[] = [
  { x: 260, y: 260, scale: 1.05, swayOffset: 0.4 },
  { x: 740, y: 290, scale: 0.92, swayOffset: 1.2 },
  { x: 860, y: 580, scale: 1.08, swayOffset: 2.1 },
  { x: 1290, y: 610, scale: 1.12, swayOffset: 0.9 },
  { x: 960, y: 830, scale: 0.95, swayOffset: 3.1 },
  { x: 1210, y: 880, scale: 1.04, swayOffset: 1.8 },
  { x: 640, y: 860, scale: 0.98, swayOffset: 2.5 },
  { x: 340, y: 740, scale: 1.1, swayOffset: 0.2 },
  { x: 1420, y: 310, scale: 0.96, swayOffset: 2.8 },
  { x: 1460, y: 980, scale: 1.06, swayOffset: 1.5 },
  { x: 1920, y: 340, scale: 0.9, swayOffset: 0.7 },
  { x: 1980, y: 950, scale: 1.0, swayOffset: 2.2 },
  { x: 760, y: 1080, scale: 1.1, swayOffset: 1.1 },
  { x: 1620, y: 1040, scale: 0.94, swayOffset: 2.9 },
];

export const GameCanvas = forwardRef<GameCanvasHandle, GameCanvasProps>(function GameCanvas(
  {
    save,
    lang,
    initialZone,
    onHudUpdate,
    onReward,
    onSummonUsed,
    onCollectLantern,
    onGoalScored,
    onConsumeTea,
    onPlayerVitals,
    onZoneChanged,
  },
  ref,
) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const saveRef = useRef(save);
  const langRef = useRef(lang);
  const resizeFnRef = useRef<(() => void) | null>(null);
  const callbacksRef = useRef({
    onHudUpdate,
    onReward,
    onSummonUsed,
    onCollectLantern,
    onGoalScored,
    onConsumeTea,
    onPlayerVitals,
    onZoneChanged,
  });

  useEffect(() => {
    saveRef.current = save;
    resizeFnRef.current?.();
  }, [save]);
  useEffect(() => {
    langRef.current = lang;
  }, [lang]);
  useEffect(() => {
    callbacksRef.current = {
      onHudUpdate,
      onReward,
      onSummonUsed,
      onCollectLantern,
      onGoalScored,
      onConsumeTea,
      onPlayerVitals,
      onZoneChanged,
    };
  }, [onHudUpdate, onReward, onSummonUsed, onCollectLantern, onGoalScored, onConsumeTea, onPlayerVitals, onZoneChanged]);

  const worldRef = useRef<{
    player: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      angle: number;
      hp: number;
      maxHp: number;
      energy: number;
      maxEnergy: number;
      shield: number;
      shieldTimer: number;
      atkBuffTimer: number;
      attackCooldown: number;
      dashCooldown: number;
      dashTimer: number;
      invuln: number;
      combo: number;
      comboTimer: number;
      stepPhase: number;
    };
    camera: { x: number; y: number; shake: number };
    keys: Record<string, boolean>;
    joystick: { dx: number; dy: number };
    enemies: Enemy[];
    coins: Coin[];
    particles: Particle[];
    texts: FloatingText[];
    waves: Shockwave[];
    slashes: SlashArc[];
    energyWaves: EnergyWave[];
    lanterns: Lantern[];
    ball: BallState;
    goalsScored: number;
    dustTimer: number;
    summonCooldowns: Record<SummonId, number>;
    pendingKhaledBlast: { timer: number; x: number; y: number } | null;
    youssefStrikes: { timer: number; remaining: number } | null;
    finisherFlash: number;
    slowMoTimer: number;
    bannerText: string;
    bannerColor: string;
    bannerTimer: number;
    currentZone: ZoneId;
    victoryBannerTimer: number;
    defeatedBannerTimer: number;
    hudTimer: number;
    respawnTimer: number;
    nextEnemyId: number;
  } | null>(null);

  const ensureWorld = () => {
    if (worldRef.current) return worldRef.current;
    const stats = computePlayerStats(saveRef.current);
    const zoneCoords =
      initialZone === 'bayt_hadj'
        ? { x: 520, y: 530 }
        : initialZone === 'oasis_palms'
          ? { x: 1120, y: 860 }
          : initialZone === 'antar_arena'
            ? { x: 1520, y: 640 }
            : { x: 960, y: 620 };

    const enemies: Enemy[] = [
      makeRaider(1, 1260, 480),
      makeRaider(2, 1340, 770),
      makeRaider(3, 860, 910),
      makeRaider(4, 1240, 960),
      makeRaider(5, 760, 620),
      makeBoss(6, 1790, 640),
    ];

    const coins: Coin[] = [];
    for (let i = 0; i < 16; i++) {
      coins.push({
        x: 340 + ((i * 197) % 1300),
        y: 280 + ((i * 311) % 760),
        value: 35 + (i % 3) * 15,
        bob: i * 0.6,
      });
    }

    worldRef.current = {
      player: {
        x: zoneCoords.x,
        y: zoneCoords.y,
        vx: 0,
        vy: 0,
        angle: 0,
        hp: Math.min(stats.maxHp, Math.max(60, saveRef.current.hp)),
        maxHp: stats.maxHp,
        energy: Math.min(100, Math.max(40, saveRef.current.energy)),
        maxEnergy: 100,
        shield: 0,
        shieldTimer: 0,
        atkBuffTimer: 0,
        attackCooldown: 0,
        dashCooldown: 0,
        dashTimer: 0,
        invuln: 0,
        combo: 0,
        comboTimer: 0,
        stepPhase: 0,
      },
      camera: { x: zoneCoords.x, y: zoneCoords.y, shake: 0 },
      keys: {},
      joystick: { dx: 0, dy: 0 },
      enemies,
      coins,
      particles: [],
      texts: [],
      waves: [],
      slashes: [],
      energyWaves: [],
      lanterns: INITIAL_LANTERNS.map((l, i) => ({ x: l.x, y: l.y, bob: i * 1.1, collected: false })),
      ball: { x: LANDMARKS.footballPitch.x, y: LANDMARKS.footballPitch.y, vx: 0, vy: 0, resetTimer: 0 },
      goalsScored: saveRef.current.goalsScored || 0,
      dustTimer: 0,
      summonCooldowns: { khaled: 0, youssef: 0, muhammad: 0, bayt_hadj: 0 },
      pendingKhaledBlast: null,
      youssefStrikes: null,
      finisherFlash: 0,
      slowMoTimer: 0,
      bannerText: '',
      bannerColor: '#f59e0b',
      bannerTimer: 0,
      currentZone: initialZone,
      victoryBannerTimer: 0,
      defeatedBannerTimer: 0,
      hudTimer: 0,
      respawnTimer: 0,
      nextEnemyId: 7,
    };
    return worldRef.current;
  };

  const emitBurst = (x: number, y: number, color: string, count: number, speedMin = 60, speedMax = 260, size = 4) => {
    const w = ensureWorld();
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = speedMin + Math.random() * (speedMax - speedMin);
      w.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.4 + Math.random() * 0.45,
        maxLife: 0.85,
        size: size * (0.6 + Math.random() * 0.8),
        color,
      });
    }
  };

  const addFloatText = (x: number, y: number, text: string, color: string, big = false) => {
    const w = ensureWorld();
    w.texts.push({ x, y, text, color, life: big ? 1.15 : 0.78, maxLife: big ? 1.15 : 0.78, big });
  };

  const damageEnemy = (e: Enemy, rawDmg: number, knockX: number, knockY: number, color = '#fbbf24') => {
    if (!e.alive) return;
    const w = ensureWorld();
    const mult = e.armorBreak > 0 ? 1.38 : 1;
    const dmg = Math.round(rawDmg * mult);
    e.hp = Math.max(0, e.hp - dmg);
    e.hitFlash = 0.14;
    const kb = e.isBoss ? 0.25 : 1;
    e.vx += knockX * kb;
    e.vy += knockY * kb;
    addFloatText(e.x + (Math.random() - 0.5) * 18, e.y - e.radius - 8, `${dmg}`, color, dmg >= 80);
    emitBurst(e.x, e.y, color, e.isBoss ? 8 : 5, 50, 170, 3.5);
    sfx.hit();

    if (e.hp <= 0) {
      e.alive = false;
      if (e.isBoss) {
        w.finisherFlash = 1.0;
        w.slowMoTimer = 0.48;
        w.camera.shake = 22;
        w.victoryBannerTimer = 4.2;
        w.waves.push({ x: e.x, y: e.y, r: 10, maxR: 340, color: '#f59e0b', life: 0.75, maxLife: 0.75, width: 10 });
        w.waves.push({ x: e.x, y: e.y, r: 10, maxR: 260, color: '#ef4444', life: 0.6, maxLife: 0.6, width: 7 });
        emitBurst(e.x, e.y, '#fbbf24', 36, 90, 380, 5);
        emitBurst(e.x, e.y, '#ef4444', 24, 60, 290, 4.5);
        sfx.finisher();
        callbacksRef.current.onReward(650, 180, false, true);
      } else {
        emitBurst(e.x, e.y, '#f59e0b', 14, 50, 190, 4);
        w.coins.push({ x: e.x, y: e.y, value: 45, bob: 0 });
        callbacksRef.current.onReward(85, 42, true, false);
      }
    }
  };

  const performAttack = () => {
    const w = ensureWorld();
    const p = w.player;
    if (p.attackCooldown > 0 || w.defeatedBannerTimer > 0) return;

    const stats = computePlayerStats(saveRef.current);
    const isLightning = saveRef.current.equippedWeapon === 'lightning_sword';
    p.attackCooldown = isLightning ? 0.25 : 0.29;
    p.combo = (p.combo % 3) + 1;
    p.comboTimer = 1.3;

    const reach = isLightning ? 116 : 94;
    const dmgBase = stats.atk * (p.atkBuffTimer > 0 ? 1.35 : 1) * (p.combo === 3 ? 1.38 : 1);

    // Kick the football if player attacks near it
    const b = w.ball;
    if (b.resetTimer <= 0 && Math.hypot(b.x - p.x, b.y - p.y) < 62) {
      let kickAng = p.angle;
      const fp = LANDMARKS.footballPitch;
      const rightGoal = Math.atan2(fp.y - b.y, fp.x + fp.w / 2 - b.x);
      const leftGoal = Math.atan2(fp.y - b.y, fp.x - fp.w / 2 - b.x);
      if (Math.cos(rightGoal - p.angle) > 0.55) kickAng = rightGoal;
      else if (Math.cos(leftGoal - p.angle) > 0.55) kickAng = leftGoal;
      b.vx = Math.cos(kickAng) * 520;
      b.vy = Math.sin(kickAng) * 520;
      emitBurst(b.x, b.y, '#e2e8f0', 7, 40, 140, 3);
      sfx.hit();
    }

    // Slight forward lunge
    p.x = clamp(p.x + Math.cos(p.angle) * 14, 70, WORLD_WIDTH - 70);
    p.y = clamp(p.y + Math.sin(p.angle) * 14, 70, WORLD_HEIGHT - 70);

    w.slashes.push({
      x: p.x,
      y: p.y,
      angle: p.angle,
      radius: reach,
      color: isLightning ? '#38bdf8' : p.combo === 3 ? '#f59e0b' : '#f8fafc',
      life: 0.19,
      maxLife: 0.19,
    });
    sfx.slash(isLightning);

    for (const e of w.enemies) {
      if (!e.alive) continue;
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= reach + e.radius) {
        const angTo = Math.atan2(dy, dx);
        const diff = Math.abs(Math.atan2(Math.sin(angTo - p.angle), Math.cos(angTo - p.angle)));
        if (diff <= 1.25 || dist < 44) {
          damageEnemy(
            e,
            dmgBase,
            Math.cos(angTo) * 210,
            Math.sin(angTo) * 210,
            isLightning ? '#38bdf8' : '#fbbf24',
          );
          w.camera.shake = Math.max(w.camera.shake, e.isBoss ? 5 : 3);
        }
      }
    }
  };

  const performDash = () => {
    const w = ensureWorld();
    const p = w.player;
    if (p.dashCooldown > 0 || p.energy < 18) return;
    p.energy = Math.max(0, p.energy - 18);
    p.dashCooldown = 0.72;
    p.dashTimer = 0.18;
    p.invuln = 0.28;
    p.vx = Math.cos(p.angle) * 680;
    p.vy = Math.sin(p.angle) * 680;
    emitBurst(p.x, p.y, '#fbbf24', 10, 40, 140, 3);
    sfx.dash();
  };

  const performWave = () => {
    const w = ensureWorld();
    const p = w.player;
    if (p.energy < 40 || w.defeatedBannerTimer > 0) return;
    p.energy -= 40;
    // Auto-aim toward nearest enemy within 420px
    const nearest = findNearestEnemy(w, p.x, p.y);
    if (nearest && Math.hypot(nearest.x - p.x, nearest.y - p.y) < 420) {
      p.angle = Math.atan2(nearest.y - p.y, nearest.x - p.x);
    }
    w.energyWaves.push({
      x: p.x + Math.cos(p.angle) * 24,
      y: p.y + Math.sin(p.angle) * 24,
      vx: Math.cos(p.angle) * 620,
      vy: Math.sin(p.angle) * 620,
      angle: p.angle,
      life: 0.78,
      maxLife: 0.78,
      hitIds: new Set<number>(),
    });
    w.camera.shake = Math.max(w.camera.shake, 4);
    emitBurst(p.x + Math.cos(p.angle) * 20, p.y + Math.sin(p.angle) * 20, '#38bdf8', 10, 50, 170, 3.5);
    sfx.wave();
  };

  const performTea = (): boolean => {
    const w = ensureWorld();
    const p = w.player;
    if (!callbacksRef.current.onConsumeTea()) return false;
    p.hp = Math.min(p.maxHp, p.hp + 55);
    p.energy = Math.min(p.maxEnergy, p.energy + 60);
    emitBurst(p.x, p.y, '#22c55e', 14, 40, 140, 4);
    addFloatText(p.x, p.y - 34, '+55 HP · +60', '#4ade80', true);
    sfx.tea();
    return true;
  };

  const performSummon = (id: SummonId): boolean => {
    const w = ensureWorld();
    const p = w.player;
    if (w.summonCooldowns[id] > 0) return false;
    const def = SUMMON_DEFS[id];
    const stats = computePlayerStats(saveRef.current);
    w.summonCooldowns[id] = def.cooldownSec * stats.cooldownScale;
    callbacksRef.current.onSummonUsed(id);

    const quote = def.quote?.[langRef.current] ?? def.name[langRef.current];

    if (id === 'khaled') {
      // Show Khaled Al-Mudammar's signature phrase before detonation
      w.bannerText = `${def.name[langRef.current]}: "${quote}"`;
      w.bannerColor = '#f97316';
      w.bannerTimer = 2.4;
      const target = findNearestEnemy(w, p.x, p.y) ?? { x: p.x + Math.cos(p.angle) * 140, y: p.y + Math.sin(p.angle) * 140 };
      w.pendingKhaledBlast = { timer: 0.72, x: target.x, y: target.y };
      w.waves.push({ x: target.x, y: target.y, r: 22, maxR: 250, color: '#f97316', life: 0.72, maxLife: 0.72, width: 4 });
      return true;
    }

    if (id === 'youssef') {
      w.bannerText = `${def.name[langRef.current]}: "${quote}"`;
      w.bannerColor = '#14b8a6';
      w.bannerTimer = 1.9;
      w.youssefStrikes = { timer: 0.05, remaining: 4 };
      sfx.youssefStrike();
      return true;
    }

    if (id === 'muhammad') {
      w.bannerText = `${def.name[langRef.current]}: "${quote}"`;
      w.bannerColor = '#10b981';
      w.bannerTimer = 2.0;
      p.shield = Math.round(95 * stats.summonPowerScale);
      p.shieldTimer = 10;
      p.energy = p.maxEnergy;
      w.waves.push({ x: p.x, y: p.y, r: 16, maxR: 185, color: '#10b981', life: 0.55, maxLife: 0.55, width: 6 });
      emitBurst(p.x, p.y, '#34d399', 18, 60, 210, 4);
      addFloatText(p.x, p.y - 42, `+${p.shield} Shield`, '#34d399', true);
      for (const e of w.enemies) {
        if (!e.alive) continue;
        const d = Math.hypot(e.x - p.x, e.y - p.y);
        if (d < 210) {
          const ang = Math.atan2(e.y - p.y, e.x - p.x);
          damageEnemy(e, 48 * stats.summonPowerScale, Math.cos(ang) * 340, Math.sin(ang) * 340, '#34d399');
        }
      }
      sfx.muhammadShield();
      return true;
    }

    // Bayt El-Hadj Youssef summon
    w.bannerText = `${def.name[langRef.current]}: "${quote}"`;
    w.bannerColor = '#eab308';
    w.bannerTimer = 2.2;
    const heal = Math.round(75 * stats.summonPowerScale);
    p.hp = Math.min(p.maxHp, p.hp + heal);
    p.energy = p.maxEnergy;
    p.atkBuffTimer = 9;
    w.waves.push({ x: p.x, y: p.y, r: 24, maxR: 260, color: '#eab308', life: 0.7, maxLife: 0.7, width: 6 });
    emitBurst(p.x, p.y, '#fde047', 24, 60, 220, 4);
    addFloatText(p.x, p.y - 42, `+${heal} HP · ATK+`, '#fde047', true);
    for (const e of w.enemies) {
      if (!e.alive) continue;
      const d = Math.hypot(e.x - p.x, e.y - p.y);
      if (d < 260) {
        const ang = Math.atan2(e.y - p.y, e.x - p.x);
        damageEnemy(e, 65 * stats.summonPowerScale, Math.cos(ang) * 200, Math.sin(ang) * 200, '#fde047');
      }
    }
    sfx.baytBless();
    return true;
  };

  const performFinisher = (): boolean => {
    const w = ensureWorld();
    const boss = w.enemies.find((e) => e.isBoss && e.alive);
    if (!boss || boss.hp / boss.maxHp > 0.25) return false;
    const p = w.player;
    const ang = Math.atan2(boss.y - p.y, boss.x - p.x);
    p.x = boss.x - Math.cos(ang) * 60;
    p.y = boss.y - Math.sin(ang) * 60;
    p.angle = ang;
    p.invuln = 1.2;
    w.finisherFlash = 1.1;
    w.slowMoTimer = 0.55;
    w.camera.shake = 26;
    w.bannerText =
      langRef.current === 'FR'
        ? 'Coup de grâce · Antar est vaincu !'
        : langRef.current === 'EN'
          ? 'Finisher · Antar Falls!'
          : langRef.current === 'DZ'
            ? 'الضربة القاضية · طاح عنتر!'
            : 'الضربة القاضية · سقوط عنتر!';
    w.bannerColor = '#f59e0b';
    w.bannerTimer = 2.6;
    w.slashes.push({ x: boss.x, y: boss.y, angle: ang + 0.5, radius: 170, color: '#fbbf24', life: 0.45, maxLife: 0.45 });
    w.slashes.push({ x: boss.x, y: boss.y, angle: ang - 0.8, radius: 170, color: '#ef4444', life: 0.45, maxLife: 0.45 });
    damageEnemy(boss, boss.hp + 999, Math.cos(ang) * 300, Math.sin(ang) * 300, '#fbbf24');
    return true;
  };

  const travelToZone = (zoneId: ZoneId) => {
    const w = ensureWorld();
    const p = w.player;
    const target =
      zoneId === 'bayt_hadj'
        ? { x: 520, y: 530 }
        : zoneId === 'oasis_palms'
          ? { x: 1120, y: 860 }
          : zoneId === 'antar_arena'
            ? { x: 1520, y: 640 }
            : { x: 960, y: 620 };
    p.x = target.x;
    p.y = target.y;
    w.camera.x = target.x;
    w.camera.y = target.y;
    w.currentZone = zoneId;
    callbacksRef.current.onZoneChanged(zoneId);
    emitBurst(target.x, target.y, '#fbbf24', 16, 40, 170, 3.5);
  };

  const respawnBoss = () => {
    const w = ensureWorld();
    const p = w.player;
    const stats = computePlayerStats(saveRef.current);
    p.maxHp = stats.maxHp;
    p.hp = stats.maxHp;
    p.energy = p.maxEnergy;
    p.shield = 0;
    p.x = 1480;
    p.y = 640;
    w.victoryBannerTimer = 0;
    w.defeatedBannerTimer = 0;
    const existing = w.enemies.find((e) => e.isBoss);
    if (existing) {
      Object.assign(existing, makeBoss(existing.id, 1790, 640));
    } else {
      w.enemies.push(makeBoss(w.nextEnemyId++, 1790, 640));
    }
    w.currentZone = 'antar_arena';
    callbacksRef.current.onZoneChanged('antar_arena');
  };

  useImperativeHandle(ref, () => ({
    attack: performAttack,
    dash: performDash,
    wave: performWave,
    summon: performSummon,
    finisher: performFinisher,
    drinkTea: performTea,
    travelToZone,
    respawnBoss,
    setJoystick: (dx, dy) => {
      const w = ensureWorld();
      w.joystick.dx = dx;
      w.joystick.dy = dy;
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = ensureWorld();

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const cw = parent.clientWidth || 1280;
      const ch = parent.clientHeight || 720;
      const is720 = saveRef.current.graphicsQuality === '720p';
      const maxH = is720 ? 720 : Math.min(900, Math.round(ch * Math.min(window.devicePixelRatio || 1, 1.5)));
      const aspect = cw / Math.max(1, ch);
      const targetH = Math.min(ch * (is720 ? 1 : 1.25), maxH);
      canvas.height = Math.max(360, Math.round(targetH));
      canvas.width = Math.max(640, Math.round(canvas.height * aspect));
    };
    resizeFnRef.current = resize;
    resize();
    window.addEventListener('resize', resize);

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const k = e.key.toLowerCase();
      w.keys[k] = true;
      if (k === ' ' || k === 'j') {
        e.preventDefault();
        performAttack();
      } else if (k === 'shift' || k === 'k') {
        performDash();
      } else if (k === 'l' || k === 'e') {
        performWave();
      } else if (k === '1') {
        performSummon('khaled');
      } else if (k === '2') {
        performSummon('youssef');
      } else if (k === '3') {
        performSummon('muhammad');
      } else if (k === '4') {
        performSummon('bayt_hadj');
      } else if (k === 'f') {
        performFinisher();
      } else if (k === 't') {
        performTea();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      w.keys[e.key.toLowerCase()] = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let rafId = 0;
    let lastTs = performance.now();

    const frame = (ts: number) => {
      const rawDt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;
      const dt = w.slowMoTimer > 0 ? rawDt * 0.35 : rawDt;
      if (w.slowMoTimer > 0) w.slowMoTimer = Math.max(0, w.slowMoTimer - rawDt);

      update(dt, rawDt);
      render(ctx, canvas.width, canvas.height, ts / 1000);
      rafId = requestAnimationFrame(frame);
    };

    const update = (dt: number, rawDt: number) => {
      const stats = computePlayerStats(saveRef.current);
      const p = w.player;
      p.maxHp = stats.maxHp;
      p.hp = Math.min(p.hp, p.maxHp);

      if (w.bannerTimer > 0) w.bannerTimer = Math.max(0, w.bannerTimer - rawDt);
      if (w.finisherFlash > 0) w.finisherFlash = Math.max(0, w.finisherFlash - rawDt * 1.15);
      if (w.victoryBannerTimer > 0) w.victoryBannerTimer = Math.max(0, w.victoryBannerTimer - rawDt);
      if (w.defeatedBannerTimer > 0) w.defeatedBannerTimer = Math.max(0, w.defeatedBannerTimer - rawDt);

      for (const sid of ['khaled', 'youssef', 'muhammad', 'bayt_hadj'] as SummonId[]) {
        if (w.summonCooldowns[sid] > 0) {
          w.summonCooldowns[sid] = Math.max(0, w.summonCooldowns[sid] - rawDt);
        }
      }

      // Pending Khaled Al-Mudammar detonation
      if (w.pendingKhaledBlast) {
        w.pendingKhaledBlast.timer -= rawDt;
        if (w.pendingKhaledBlast.timer <= 0) {
          const bx = w.pendingKhaledBlast.x;
          const by = w.pendingKhaledBlast.y;
          w.pendingKhaledBlast = null;
          w.camera.shake = 18;
          w.waves.push({ x: bx, y: by, r: 16, maxR: 290, color: '#f97316', life: 0.6, maxLife: 0.6, width: 10 });
          w.waves.push({ x: bx, y: by, r: 10, maxR: 210, color: '#fef08a', life: 0.48, maxLife: 0.48, width: 6 });
          emitBurst(bx, by, '#f97316', 32, 80, 360, 5.5);
          emitBurst(bx, by, '#fde047', 18, 60, 260, 4);
          sfx.khaledBoom();
          for (const e of w.enemies) {
            if (!e.alive) continue;
            const d = Math.hypot(e.x - bx, e.y - by);
            if (d < 295 + e.radius) {
              const ang = Math.atan2(e.y - by, e.x - bx);
              damageEnemy(e, 145 * stats.summonPowerScale, Math.cos(ang) * 380, Math.sin(ang) * 380, '#fb923c');
            }
          }
        }
      }

      // Youssef Al-Haqqar rapid strikes
      if (w.youssefStrikes) {
        w.youssefStrikes.timer -= rawDt;
        if (w.youssefStrikes.timer <= 0) {
          w.youssefStrikes.remaining -= 1;
          w.youssefStrikes.timer = 0.14;
          const target = findNearestEnemy(w, p.x, p.y);
          if (target) {
            const ang = Math.random() * Math.PI * 2;
            w.slashes.push({ x: target.x, y: target.y, angle: ang, radius: 96, color: '#2dd4bf', life: 0.28, maxLife: 0.28 });
            target.armorBreak = 6;
            damageEnemy(target, 54 * stats.summonPowerScale, Math.cos(ang) * 140, Math.sin(ang) * 140, '#2dd4bf');
          }
          if (w.youssefStrikes.remaining <= 0) w.youssefStrikes = null;
        }
      }

      // Player timers
      if (p.attackCooldown > 0) p.attackCooldown -= dt;
      if (p.dashCooldown > 0) p.dashCooldown -= dt;
      if (p.dashTimer > 0) p.dashTimer -= dt;
      if (p.invuln > 0) p.invuln -= dt;
      if (p.atkBuffTimer > 0) p.atkBuffTimer -= dt;
      if (p.shieldTimer > 0) {
        p.shieldTimer -= dt;
        if (p.shieldTimer <= 0) p.shield = 0;
      }
      if (p.comboTimer > 0) {
        p.comboTimer -= dt;
        if (p.comboTimer <= 0) p.combo = 0;
      }
      p.energy = Math.min(p.maxEnergy, p.energy + dt * 9.5);

      // Gentle healing near Bayt El-Hadj Youssef
      const dBayt = Math.hypot(p.x - LANDMARKS.baytHadj.x, p.y - LANDMARKS.baytHadj.y);
      if (dBayt < LANDMARKS.baytHadj.r + 30 && p.hp < p.maxHp) {
        p.hp = Math.min(p.maxHp, p.hp + dt * 11);
      }

      // Movement
      let ix = w.joystick.dx;
      let iy = w.joystick.dy;
      if (w.keys.w || w.keys.arrowup) iy -= 1;
      if (w.keys.s || w.keys.arrowdown) iy += 1;
      if (w.keys.a || w.keys.arrowleft) ix -= 1;
      if (w.keys.d || w.keys.arrowright) ix += 1;
      const mag = Math.hypot(ix, iy);
      if (mag > 0.08 && w.defeatedBannerTimer <= 0) {
        const nx = ix / Math.max(1, mag);
        const ny = iy / Math.max(1, mag);
        if (p.dashTimer <= 0) {
          p.vx = nx * stats.speed;
          p.vy = ny * stats.speed;
        }
        p.angle = Math.atan2(ny, nx);
        p.stepPhase += dt * 12;
      } else if (p.dashTimer <= 0) {
        p.vx *= 0.72;
        p.vy *= 0.72;
      }

      p.x = clamp(p.x + p.vx * dt, 64, WORLD_WIDTH - 64);
      p.y = clamp(p.y + p.vy * dt, 64, WORLD_HEIGHT - 64);

      // Vehicle dust trail when moving fast
      if (mag > 0.25 && saveRef.current.equippedVehicle === 'sand_buggy') {
        w.dustTimer += dt;
        if (w.dustTimer > 0.09) {
          w.dustTimer = 0;
          w.particles.push({
            x: p.x - Math.cos(p.angle) * 18 + (Math.random() - 0.5) * 10,
            y: p.y - Math.sin(p.angle) * 18 + 14,
            vx: -Math.cos(p.angle) * 28,
            vy: -Math.sin(p.angle) * 16,
            life: 0.35,
            maxLife: 0.35,
            size: 5 + Math.random() * 4,
            color: 'rgba(217, 168, 92, 0.55)',
          });
        }
      }

      // Soft push out of oasis water center
      const ox = (p.x - LANDMARKS.oasisPool.x) / (LANDMARKS.oasisPool.rx * 0.78);
      const oy = (p.y - LANDMARKS.oasisPool.y) / (LANDMARKS.oasisPool.ry * 0.78);
      const od = Math.hypot(ox, oy);
      if (od < 1 && od > 0.001) {
        p.x = LANDMARKS.oasisPool.x + (ox / od) * LANDMARKS.oasisPool.rx * 0.78;
        p.y = LANDMARKS.oasisPool.y + (oy / od) * LANDMARKS.oasisPool.ry * 0.78;
      }

      // Collectible Lanterns (الفوانيس)
      let remainingLanterns = 0;
      for (const l of w.lanterns) {
        if (l.collected) continue;
        l.bob += dt * 3.5;
        remainingLanterns++;
        if (Math.hypot(p.x - l.x, p.y - l.y) < 42) {
          l.collected = true;
          remainingLanterns--;
          callbacksRef.current.onReward(120, 35, false, false);
          callbacksRef.current.onCollectLantern();
          emitBurst(l.x, l.y, '#fcd34d', 18, 50, 190, 4.2);
          addFloatText(l.x, l.y - 26, '+120', '#fef08a', true);
          sfx.lantern();
          if (remainingLanterns === 0) {
            w.bannerText =
              langRef.current === 'FR'
                ? 'Toutes les lanternes réunies ! +350 DZD'
                : langRef.current === 'EN'
                  ? 'All 5 Lanterns Collected! +350 DZD'
                  : 'جمعت كل الفوانيس الخمسة! +350 دج';
            w.bannerColor = '#eab308';
            w.bannerTimer = 2.6;
            callbacksRef.current.onReward(350, 100, false, false);
            window.setTimeout(() => {
              w.lanterns.forEach((item) => {
                item.collected = false;
              });
            }, 9000);
          }
        }
      }

      // Football physics & scoring
      const fp = LANDMARKS.footballPitch;
      const b = w.ball;
      if (b.resetTimer > 0) {
        b.resetTimer -= rawDt;
        if (b.resetTimer <= 0) {
          b.x = fp.x;
          b.y = fp.y;
          b.vx = 0;
          b.vy = 0;
        }
      } else {
        const bdx = b.x - p.x;
        const bdy = b.y - p.y;
        const bd = Math.hypot(bdx, bdy);
        if (bd < 30 && bd > 0.01) {
          const push = Math.max(120, Math.hypot(p.vx, p.vy) * 1.15);
          b.vx = (bdx / bd) * push;
          b.vy = (bdy / bd) * push;
        }
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.vx *= Math.pow(0.28, dt);
        b.vy *= Math.pow(0.28, dt);

        const inGoalY = Math.abs(b.y - fp.y) < 38;
        if (inGoalY && (b.x > fp.x + fp.w / 2 - 4 || b.x < fp.x - fp.w / 2 + 4)) {
          b.resetTimer = 1.8;
          w.goalsScored += 1;
          callbacksRef.current.onReward(100, 28, false, false);
          callbacksRef.current.onGoalScored();
          emitBurst(b.x, b.y, '#4ade80', 22, 60, 220, 4);
          addFloatText(
            b.x,
            b.y - 28,
            langRef.current === 'FR' ? 'BUT ! +100' : langRef.current === 'EN' ? 'GOAL! +100' : 'هدف! +100',
            '#4ade80',
            true,
          );
          sfx.goal();
        } else {
          if (b.x < fp.x - fp.w / 2 - 12 || b.x > fp.x + fp.w / 2 + 12) {
            b.x = clamp(b.x, fp.x - fp.w / 2 - 12, fp.x + fp.w / 2 + 12);
            b.vx *= -0.7;
          }
          if (b.y < fp.y - fp.h / 2 - 12 || b.y > fp.y + fp.h / 2 + 12) {
            b.y = clamp(b.y, fp.y - fp.h / 2 - 12, fp.y + fp.h / 2 + 12);
            b.vy *= -0.7;
          }
        }
      }

      // Coins pickup
      for (let i = w.coins.length - 1; i >= 0; i--) {
        const c = w.coins[i];
        c.bob += dt * 4;
        if (Math.hypot(p.x - c.x, p.y - c.y) < 38) {
          callbacksRef.current.onReward(c.value, 6, false, false);
          addFloatText(c.x, c.y - 12, `+${c.value}`, '#fde047');
          emitBurst(c.x, c.y, '#fbbf24', 6, 30, 110, 2.5);
          sfx.coin();
          w.coins.splice(i, 1);
        }
      }

      // Enemies & Boss AI
      for (const e of w.enemies) {
        if (!e.alive) continue;
        if (e.hitFlash > 0) e.hitFlash -= dt;
        if (e.armorBreak > 0) e.armorBreak -= dt;
        if (e.attackCooldown > 0) e.attackCooldown -= dt;

        const dx = p.x - e.x;
        const dy = p.y - e.y;
        const dist = Math.hypot(dx, dy);
        const aggroDist = e.isBoss ? 470 : 320;

        if (e.telegraph > 0) {
          e.telegraph -= dt;
          if (e.telegraph <= 0) {
            const impactR = e.isBoss ? 128 : 66;
            w.waves.push({
              x: e.telegraphX,
              y: e.telegraphY,
              r: 12,
              maxR: impactR,
              color: e.isBoss ? '#ef4444' : '#f97316',
              life: 0.36,
              maxLife: 0.36,
              width: e.isBoss ? 7 : 4,
            });
            w.camera.shake = Math.max(w.camera.shake, e.isBoss ? 9 : 4);
            if (Math.hypot(p.x - e.telegraphX, p.y - e.telegraphY) < impactR + 18 && p.invuln <= 0) {
              applyPlayerDamage(e.isBoss ? (e.hp < e.maxHp * 0.5 ? 28 : 22) : 11, stats.def);
            }
          }
        } else if (dist < aggroDist && w.defeatedBannerTimer <= 0) {
          const dirX = dx / Math.max(1, dist);
          const dirY = dy / Math.max(1, dist);
          if (dist > e.radius + 36) {
            e.vx += dirX * e.speed * dt * 4.5;
            e.vy += dirY * e.speed * dt * 4.5;
          }
          if (e.attackCooldown <= 0 && dist < (e.isBoss ? 190 : 98)) {
            e.telegraphX = p.x;
            e.telegraphY = p.y;
            e.telegraph = e.isBoss ? 0.65 : 0.55;
            e.attackCooldown = e.isBoss ? (e.hp < e.maxHp * 0.5 ? 1.85 : 2.5) : 2.1;
          }
        } else {
          // Return gently toward patrol spot
          const hx = e.homeX - e.x;
          const hy = e.homeY - e.y;
          if (Math.hypot(hx, hy) > 30) {
            e.vx += hx * dt * 0.9;
            e.vy += hy * dt * 0.9;
          }
        }

        e.vx *= 0.84;
        e.vy *= 0.84;
        e.x = clamp(e.x + e.vx * dt, 70, WORLD_WIDTH - 70);
        e.y = clamp(e.y + e.vy * dt, 70, WORLD_HEIGHT - 70);
      }

      // Respawn raiders gently if cleared
      const aliveRaiders = w.enemies.filter((e) => !e.isBoss && e.alive).length;
      if (aliveRaiders < 3) {
        w.respawnTimer += dt;
        if (w.respawnTimer > 5.5) {
          w.respawnTimer = 0;
          const rx = 680 + Math.random() * 720;
          const ry = 360 + Math.random() * 680;
          w.enemies.push(makeRaider(w.nextEnemyId++, rx, ry));
        }
      }

      // Particles, shockwaves, slashes, texts
      for (let i = w.particles.length - 1; i >= 0; i--) {
        const pt = w.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vx *= 0.92;
        pt.vy *= 0.92;
        pt.life -= rawDt;
        if (pt.life <= 0) w.particles.splice(i, 1);
      }
      for (let i = w.waves.length - 1; i >= 0; i--) {
        const wv = w.waves[i];
        wv.life -= rawDt;
        const t = 1 - Math.max(0, wv.life / wv.maxLife);
        wv.r = wv.maxR * (0.15 + 0.85 * Math.pow(t, 0.7));
        if (wv.life <= 0) w.waves.splice(i, 1);
      }
      // Energy waves movement & hit check
      for (let i = w.energyWaves.length - 1; i >= 0; i--) {
        const ew = w.energyWaves[i];
        ew.x += ew.vx * dt;
        ew.y += ew.vy * dt;
        ew.life -= rawDt;
        for (const e of w.enemies) {
          if (!e.alive || ew.hitIds.has(e.id)) continue;
          if (Math.hypot(e.x - ew.x, e.y - ew.y) < e.radius + 44) {
            ew.hitIds.add(e.id);
            damageEnemy(e, stats.atk * 2.15, Math.cos(ew.angle) * 260, Math.sin(ew.angle) * 260, '#38bdf8');
          }
        }
        if (ew.life <= 0) w.energyWaves.splice(i, 1);
      }

      for (let i = w.slashes.length - 1; i >= 0; i--) {
        w.slashes[i].life -= rawDt;
        if (w.slashes[i].life <= 0) w.slashes.splice(i, 1);
      }
      for (let i = w.texts.length - 1; i >= 0; i--) {
        w.texts[i].y -= rawDt * 38;
        w.texts[i].life -= rawDt;
        if (w.texts[i].life <= 0) w.texts.splice(i, 1);
      }

      // Camera smooth follow
      w.camera.x += (p.x - w.camera.x) * Math.min(1, rawDt * 7.5);
      w.camera.y += (p.y - w.camera.y) * Math.min(1, rawDt * 7.5);
      if (w.camera.shake > 0) w.camera.shake = Math.max(0, w.camera.shake - rawDt * 38);

      // Determine zone
      let zone: ZoneId = 'oued_morra';
      if (Math.hypot(p.x - LANDMARKS.baytHadj.x, p.y - LANDMARKS.baytHadj.y) < 220) zone = 'bayt_hadj';
      else if (Math.hypot(p.x - LANDMARKS.antarGate.x, p.y - LANDMARKS.antarGate.y) < 340) zone = 'antar_arena';
      else if (p.y > 760) zone = 'oasis_palms';
      if (zone !== w.currentZone) {
        w.currentZone = zone;
        callbacksRef.current.onZoneChanged(zone);
      }

      // Throttled HUD updates (~10fps for zero jank)
      w.hudTimer += rawDt;
      if (w.hudTimer >= 0.09) {
        w.hudTimer = 0;
        const boss = w.enemies.find((e) => e.isBoss && e.alive);
        const nearBoss = Boolean(boss && Math.hypot(p.x - boss.x, p.y - boss.y) < 520);
        callbacksRef.current.onPlayerVitals(Math.round(p.hp), Math.round(p.energy));
        callbacksRef.current.onHudUpdate({
          hp: Math.round(p.hp),
          maxHp: Math.round(p.maxHp),
          energy: Math.round(p.energy),
          maxEnergy: p.maxEnergy,
          shield: Math.round(p.shield),
          combo: p.combo,
          bossActive: nearBoss,
          bossName: langRef.current === 'FR' ? 'Antar' : langRef.current === 'EN' ? 'Antar' : 'عنتر',
          bossHp: boss ? Math.round(boss.hp) : 0,
          bossMaxHp: boss ? boss.maxHp : 1,
          bossPhase: boss && boss.hp < boss.maxHp * 0.5 ? 2 : 1,
          finisherReady: Boolean(boss && boss.hp > 0 && boss.hp / boss.maxHp <= 0.25),
          nearBayt: dBayt < LANDMARKS.baytHadj.r + 30,
          nearBossGate: nearBoss,
          summonCooldowns: { ...w.summonCooldowns },
          zoneId: w.currentZone,
          enemiesAlive: w.enemies.filter((e) => e.alive).length,
          lanternsLeft: w.lanterns.filter((l) => !l.collected).length,
          goalsScored: w.goalsScored,
          waveReady: p.energy >= 40,
          victoryBanner: w.victoryBannerTimer > 0,
          defeatedBanner: w.defeatedBannerTimer > 0,
        });
      }
    };

    const applyPlayerDamage = (raw: number, def: number) => {
      const p = w.player;
      const mitigated = Math.max(4, Math.round(raw - def * 0.45));
      let remaining = mitigated;
      if (p.shield > 0) {
        const absorbed = Math.min(p.shield, remaining);
        p.shield -= absorbed;
        remaining -= absorbed;
      }
      if (remaining > 0) {
        p.hp = Math.max(0, p.hp - remaining);
        addFloatText(p.x, p.y - 34, `-${remaining}`, '#f87171');
      } else {
        addFloatText(p.x, p.y - 34, 'BLOCK', '#34d399');
      }
      p.invuln = 0.45;
      w.camera.shake = Math.max(w.camera.shake, 7);
      if (p.hp <= 0) {
        w.defeatedBannerTimer = 999;
      }
    };

    const render = (c: CanvasRenderingContext2D, vw: number, vh: number, time: number) => {
      // Base twilight sand tone
      c.fillStyle = '#1b1a23';
      c.fillRect(0, 0, vw, vh);

      const shakeX = w.camera.shake > 0 ? (Math.random() - 0.5) * w.camera.shake : 0;
      const shakeY = w.camera.shake > 0 ? (Math.random() - 0.5) * w.camera.shake : 0;
      const camLeft = clamp(w.camera.x - vw / 2, 0, Math.max(0, WORLD_WIDTH - vw));
      const camTop = clamp(w.camera.y - vh / 2, 0, Math.max(0, WORLD_HEIGHT - vh));

      c.save();
      c.translate(-camLeft + shakeX, -camTop + shakeY);

      // Desert ground gradient
      const sandGrad = c.createLinearGradient(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      sandGrad.addColorStop(0, '#3a2e25');
      sandGrad.addColorStop(0.5, '#4b3828');
      sandGrad.addColorStop(1, '#2b2421');
      c.fillStyle = sandGrad;
      c.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

      // Subtle dune ridge contours
      c.strokeStyle = 'rgba(245, 198, 120, 0.08)';
      c.lineWidth = 3;
      for (let i = 0; i < 9; i++) {
        const yBase = 120 + i * 145;
        c.beginPath();
        c.moveTo(0, yBase);
        for (let x = 0; x <= WORLD_WIDTH; x += 220) {
          c.quadraticCurveTo(x + 110, yBase + (i % 2 === 0 ? -36 : 36), x + 220, yBase);
        }
        c.stroke();
      }

      // Main road from Bayt El-Hadj Youssef -> Oued Morra -> Antar Arena
      c.strokeStyle = 'rgba(18, 18, 28, 0.32)';
      c.lineWidth = 82;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(LANDMARKS.baytHadj.x, LANDMARKS.baytHadj.y + 70);
      c.quadraticCurveTo(860, 560, 1240, 560);
      c.lineTo(LANDMARKS.antarGate.x - 160, LANDMARKS.antarGate.y);
      c.stroke();
      c.strokeStyle = 'rgba(217, 168, 92, 0.14)';
      c.lineWidth = 4;
      c.setLineDash([18, 22]);
      c.stroke();
      c.setLineDash([]);

      // Oasis Pool (Oued Morra wadi water)
      const op = LANDMARKS.oasisPool;
      c.save();
      c.fillStyle = 'rgba(16, 185, 129, 0.18)';
      c.beginPath();
      c.ellipse(op.x, op.y, op.rx + 26, op.ry + 22, 0, 0, Math.PI * 2);
      c.fill();

      const waterGrad = c.createRadialGradient(op.x - 20, op.y - 10, 15, op.x, op.y, op.rx);
      waterGrad.addColorStop(0, '#0ea5a0');
      waterGrad.addColorStop(0.65, '#0f5c6e');
      waterGrad.addColorStop(1, '#143847');
      c.fillStyle = waterGrad;
      c.beginPath();
      c.ellipse(op.x, op.y, op.rx, op.ry, 0, 0, Math.PI * 2);
      c.fill();

      // Shimmer lines
      c.strokeStyle = 'rgba(153, 246, 228, 0.32)';
      c.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const sx = op.x - 90 + i * 58 + Math.sin(time * 1.8 + i) * 14;
        const sy = op.y - 32 + (i % 2) * 52;
        c.beginPath();
        c.moveTo(sx - 24, sy);
        c.lineTo(sx + 24, sy);
        c.stroke();
      }
      c.restore();

      // Bayt El-Hadj Youssef landmark courtyard
      const bh = LANDMARKS.baytHadj;
      c.save();
      const auraGrad = c.createRadialGradient(bh.x, bh.y + 30, 18, bh.x, bh.y + 30, bh.r + 36);
      auraGrad.addColorStop(0, 'rgba(234, 179, 8, 0.28)');
      auraGrad.addColorStop(1, 'rgba(234, 179, 8, 0)');
      c.fillStyle = auraGrad;
      c.beginPath();
      c.arc(bh.x, bh.y + 30, bh.r + 36, 0, Math.PI * 2);
      c.fill();

      // Courtyard floor
      c.fillStyle = '#5c432c';
      c.strokeStyle = '#eab308';
      c.lineWidth = 2.5;
      c.fillRect(bh.x - 108, bh.y - 68, 216, 152);
      c.strokeRect(bh.x - 108, bh.y - 68, 216, 152);

      // Mudbrick walls with 2.5D roof facade
      c.fillStyle = '#8a5d3b';
      c.fillRect(bh.x - 98, bh.y - 96, 196, 62);
      c.fillStyle = '#6f482b';
      c.fillRect(bh.x - 98, bh.y - 34, 196, 14);
      // Carved arched wooden door
      c.fillStyle = '#3b2416';
      c.beginPath();
      c.arc(bh.x, bh.y - 42, 22, Math.PI, 0);
      c.lineTo(bh.x + 22, bh.y - 16);
      c.lineTo(bh.x - 22, bh.y - 16);
      c.closePath();
      c.fill();
      c.strokeStyle = '#f59e0b';
      c.lineWidth = 2;
      c.stroke();

      // Glowing brass lanterns
      for (const lx of [bh.x - 42, bh.x + 42]) {
        c.fillStyle = '#fde047';
        c.beginPath();
        c.arc(lx, bh.y - 48 + Math.sin(time * 3 + lx) * 1.2, 5.5, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = '#fef3c7';
      c.font = '700 15px Cairo, sans-serif';
      c.textAlign = 'center';
      c.fillText(SUMMON_DEFS.bayt_hadj.name[langRef.current], bh.x, bh.y + 106);
      c.restore();

      // Mini Football Pitch (ملعب واد مرة)
      const fp = LANDMARKS.footballPitch;
      c.save();
      c.fillStyle = 'rgba(21, 128, 61, 0.58)';
      c.strokeStyle = 'rgba(241, 245, 249, 0.72)';
      c.lineWidth = 3;
      roundRect(c, fp.x - fp.w / 2, fp.y - fp.h / 2, fp.w, fp.h, 8);
      c.fill();
      c.stroke();
      // Center line & circle
      c.beginPath();
      c.moveTo(fp.x, fp.y - fp.h / 2);
      c.lineTo(fp.x, fp.y + fp.h / 2);
      c.stroke();
      c.beginPath();
      c.arc(fp.x, fp.y, 28, 0, Math.PI * 2);
      c.stroke();
      // Goals
      c.strokeStyle = '#fbbf24';
      c.lineWidth = 4;
      c.strokeRect(fp.x - fp.w / 2 - 12, fp.y - 36, 12, 72);
      c.strokeRect(fp.x + fp.w / 2, fp.y - 36, 12, 72);
      // Football
      if (w.ball.resetTimer <= 0) {
        c.fillStyle = 'rgba(0,0,0,0.35)';
        c.beginPath();
        c.ellipse(w.ball.x, w.ball.y + 8, 9, 4, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#f8fafc';
        c.strokeStyle = '#0f172a';
        c.lineWidth = 2;
        c.beginPath();
        c.arc(w.ball.x, w.ball.y, 9, 0, Math.PI * 2);
        c.fill();
        c.stroke();
      }
      c.fillStyle = '#dcfce7';
      c.font = '700 13px Cairo, sans-serif';
      c.textAlign = 'center';
      c.fillText(
        langRef.current === 'FR' ? 'Terrain' : langRef.current === 'EN' ? 'Pitch' : 'ملعب واد مرة',
        fp.x,
        fp.y - fp.h / 2 - 10,
      );
      c.restore();

      // Collectible Lanterns (الفوانيس)
      for (const l of w.lanterns) {
        if (l.collected) continue;
        const by = Math.sin(l.bob) * 5;
        c.save();
        const lg = c.createRadialGradient(l.x, l.y + by, 4, l.x, l.y + by, 38);
        lg.addColorStop(0, 'rgba(253, 224, 71, 0.72)');
        lg.addColorStop(1, 'rgba(253, 224, 71, 0)');
        c.fillStyle = lg;
        c.beginPath();
        c.arc(l.x, l.y + by, 38, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#f59e0b';
        c.strokeStyle = '#fef08a';
        c.lineWidth = 2;
        roundRect(c, l.x - 9, l.y - 12 + by, 18, 22, 5);
        c.fill();
        c.stroke();
        c.fillStyle = '#fef9c3';
        c.beginPath();
        c.arc(l.x, l.y - 1 + by, 4.5, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }

      // Antar Boss Arena stone circle
      const ag = LANDMARKS.antarGate;
      c.save();
      c.fillStyle = 'rgba(24, 18, 24, 0.56)';
      c.beginPath();
      c.arc(ag.x, ag.y, ag.r + 25, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = 'rgba(239, 68, 68, 0.58)';
      c.lineWidth = 4;
      c.beginPath();
      c.arc(ag.x, ag.y, ag.r, 0, Math.PI * 2);
      c.stroke();
      c.strokeStyle = 'rgba(245, 158, 11, 0.35)';
      c.lineWidth = 2;
      c.setLineDash([12, 10]);
      c.beginPath();
      c.arc(ag.x, ag.y, ag.r - 28, 0, Math.PI * 2);
      c.stroke();
      c.setLineDash([]);
      c.fillStyle = '#fecaca';
      c.font = '700 16px Cairo, sans-serif';
      c.textAlign = 'center';
      c.fillText(
        langRef.current === 'FR' ? 'Arène d’Antar' : langRef.current === 'EN' ? 'Antar Arena' : 'ميدان عنتر',
        ag.x,
        ag.y - ag.r - 12,
      );
      c.restore();

      // Border wall stones
      c.strokeStyle = 'rgba(245, 158, 11, 0.25)';
      c.lineWidth = 6;
      c.strokeRect(24, 24, WORLD_WIDTH - 48, WORLD_HEIGHT - 48);

      // Coins
      for (const coin of w.coins) {
        const by = Math.sin(coin.bob) * 3.5;
        c.fillStyle = 'rgba(0,0,0,0.32)';
        c.beginPath();
        c.ellipse(coin.x, coin.y + 8, 8, 4, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#f59e0b';
        c.beginPath();
        c.arc(coin.x, coin.y + by, 8, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#fef08a';
        c.beginPath();
        c.arc(coin.x - 2, coin.y + by - 2, 3, 0, Math.PI * 2);
        c.fill();
      }

      // Enemy telegraph danger circles
      for (const e of w.enemies) {
        if (!e.alive || e.telegraph <= 0) continue;
        const r = e.isBoss ? 128 : 66;
        c.save();
        c.fillStyle = e.isBoss ? 'rgba(239, 68, 68, 0.16)' : 'rgba(249, 115, 22, 0.14)';
        c.strokeStyle = e.isBoss ? '#ef4444' : '#f97316';
        c.lineWidth = 2.5;
        c.beginPath();
        c.arc(e.telegraphX, e.telegraphY, r, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        c.restore();
      }

      // Pending Khaled blast target
      if (w.pendingKhaledBlast) {
        const kb = w.pendingKhaledBlast;
        const progress = Math.max(0, Math.min(1, 1 - kb.timer / 0.72));
        c.save();
        const kg = c.createRadialGradient(kb.x, kb.y, 12, kb.x, kb.y, 240);
        kg.addColorStop(0, 'rgba(254, 240, 138, 0.38)');
        kg.addColorStop(0.5, 'rgba(249, 115, 22, 0.24)');
        kg.addColorStop(1, 'rgba(249, 115, 22, 0)');
        c.fillStyle = kg;
        c.beginPath();
        c.arc(kb.x, kb.y, 240, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = 'rgba(251, 146, 60, 0.55)';
        c.lineWidth = 3;
        c.setLineDash([10, 8]);
        c.beginPath();
        c.arc(kb.x, kb.y, 220 * (1 - progress) + 32, 0, Math.PI * 2);
        c.stroke();
        c.setLineDash([]);
        c.strokeStyle = '#fef08a';
        c.lineWidth = 5;
        c.beginPath();
        c.arc(kb.x, kb.y, 44, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
        c.stroke();
        c.restore();
      }

      // Shockwaves
      for (const wv of w.waves) {
        const alpha = Math.max(0, wv.life / wv.maxLife);
        c.save();
        c.globalAlpha = alpha;
        c.strokeStyle = wv.color;
        c.lineWidth = wv.width;
        c.beginPath();
        c.arc(wv.x, wv.y, wv.r, 0, Math.PI * 2);
        c.stroke();
        c.restore();
      }

      // Draw enemies
      for (const e of w.enemies) {
        if (!e.alive) continue;
        drawEnemy(c, e, time);
      }

      // Draw player
      drawPlayer(c, w.player, saveRef.current, time);

      // Energy crescent waves (موجة)
      for (const ew of w.energyWaves) {
        const alpha = Math.max(0, ew.life / ew.maxLife);
        c.save();
        c.globalAlpha = alpha;
        c.translate(ew.x, ew.y);
        c.rotate(ew.angle);
        c.strokeStyle = '#38bdf8';
        c.lineWidth = 10;
        c.lineCap = 'round';
        c.beginPath();
        c.arc(-18, 0, 42, -0.95, 0.95);
        c.stroke();
        c.strokeStyle = '#fef08a';
        c.lineWidth = 4;
        c.beginPath();
        c.arc(-14, 0, 40, -0.75, 0.75);
        c.stroke();
        c.restore();
      }

      // Slash arcs
      for (const sl of w.slashes) {
        const alpha = Math.max(0, sl.life / sl.maxLife);
        c.save();
        c.globalAlpha = alpha;
        c.strokeStyle = sl.color;
        c.lineWidth = 9;
        c.lineCap = 'round';
        c.beginPath();
        c.arc(sl.x, sl.y, sl.radius * 0.72, sl.angle - 0.9, sl.angle + 0.9);
        c.stroke();
        c.lineWidth = 4;
        c.strokeStyle = '#ffffff';
        c.beginPath();
        c.arc(sl.x, sl.y, sl.radius * 0.72, sl.angle - 0.7, sl.angle + 0.7);
        c.stroke();
        c.restore();
      }

      // Palm trees (2.5D canopy foreground)
      for (const palm of PALMS) {
        drawPalm(c, palm, time);
      }

      // Particles
      for (const pt of w.particles) {
        c.save();
        c.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        c.fillStyle = pt.color;
        c.beginPath();
        c.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }

      // Floating numbers
      for (const ft of w.texts) {
        c.save();
        c.globalAlpha = Math.max(0, ft.life / ft.maxLife);
        c.font = ft.big ? '800 20px Changa, sans-serif' : '700 15px Cairo, sans-serif';
        c.textAlign = 'center';
        c.fillStyle = '#090d16';
        c.fillText(ft.text, ft.x + 1, ft.y + 1);
        c.fillStyle = ft.color;
        c.fillText(ft.text, ft.x, ft.y);
        c.restore();
      }

      c.restore();

      // Finisher radial speedlines & golden flash (screen-space)
      if (w.finisherFlash > 0) {
        c.save();
        c.globalAlpha = w.finisherFlash * 0.42;
        const fg = c.createRadialGradient(vw / 2, vh / 2, 40, vw / 2, vh / 2, vw * 0.65);
        fg.addColorStop(0, '#fef08a');
        fg.addColorStop(0.55, '#ef4444');
        fg.addColorStop(1, 'transparent');
        c.fillStyle = fg;
        c.fillRect(0, 0, vw, vh);
        c.strokeStyle = 'rgba(255,255,255,0.65)';
        c.lineWidth = 3;
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * Math.PI * 2 + time * 1.4;
          c.beginPath();
          c.moveTo(vw / 2 + Math.cos(a) * 90, vh / 2 + Math.sin(a) * 90);
          c.lineTo(vw / 2 + Math.cos(a) * vw * 0.6, vh / 2 + Math.sin(a) * vw * 0.6);
          c.stroke();
        }
        c.restore();
      }

      // Dramatic Summon / Finisher phrase banner in world canvas
      if (w.bannerTimer > 0 && w.bannerText) {
        const a = Math.min(1, w.bannerTimer * 1.6);
        c.save();
        c.globalAlpha = a;
        const bw = Math.min(vw - 60, 560);
        const bx = (vw - bw) / 2;
        const by = 78;
        c.fillStyle = 'rgba(9, 13, 22, 0.88)';
        c.strokeStyle = w.bannerColor;
        c.lineWidth = 2;
        roundRect(c, bx, by, bw, 46, 12);
        c.fill();
        c.stroke();
        c.fillStyle = '#fef3c7';
        c.font = '800 18px Changa, Cairo, sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(w.bannerText, vw / 2, by + 23);
        c.restore();
      }

      // Subtle atmospheric twilight vignette
      const vig = c.createRadialGradient(vw / 2, vh / 2, vw * 0.34, vw / 2, vh / 2, vw * 0.68);
      vig.addColorStop(0, 'transparent');
      vig.addColorStop(1, 'rgba(6, 10, 19, 0.42)');
      c.fillStyle = vig;
      c.fillRect(0, 0, vw, vh);

      // Compact Live Corner Minimap (top-right in LTR / away from HUD vitals)
      if (vw >= 520) {
        const mw = 132;
        const mh = 80;
        const mx = langRef.current === 'AR' || langRef.current === 'DZ' ? 14 : vw - mw - 14;
        const my = 104;
        const sx = mw / WORLD_WIDTH;
        const sy = mh / WORLD_HEIGHT;
        c.save();
        c.fillStyle = 'rgba(9, 13, 22, 0.76)';
        c.strokeStyle = 'rgba(245, 158, 11, 0.35)';
        c.lineWidth = 1.5;
        roundRect(c, mx, my, mw, mh, 10);
        c.fill();
        c.stroke();

        // Oasis
        c.fillStyle = 'rgba(20, 184, 166, 0.6)';
        c.beginPath();
        c.ellipse(
          mx + LANDMARKS.oasisPool.x * sx,
          my + LANDMARKS.oasisPool.y * sy,
          LANDMARKS.oasisPool.rx * sx,
          LANDMARKS.oasisPool.ry * sy,
          0,
          0,
          Math.PI * 2,
        );
        c.fill();

        // Football Pitch
        c.fillStyle = 'rgba(34, 197, 94, 0.55)';
        c.fillRect(
          mx + (LANDMARKS.footballPitch.x - LANDMARKS.footballPitch.w / 2) * sx,
          my + (LANDMARKS.footballPitch.y - LANDMARKS.footballPitch.h / 2) * sy,
          LANDMARKS.footballPitch.w * sx,
          LANDMARKS.footballPitch.h * sy,
        );

        // Bayt El-Hadj Youssef
        c.fillStyle = '#eab308';
        c.fillRect(mx + LANDMARKS.baytHadj.x * sx - 4, my + LANDMARKS.baytHadj.y * sy - 4, 8, 8);

        // Antar Arena
        c.strokeStyle = '#ef4444';
        c.lineWidth = 1.5;
        c.beginPath();
        c.arc(mx + LANDMARKS.antarGate.x * sx, my + LANDMARKS.antarGate.y * sy, LANDMARKS.antarGate.r * sx, 0, Math.PI * 2);
        c.stroke();

        // Lanterns
        c.fillStyle = '#fef08a';
        for (const l of w.lanterns) {
          if (l.collected) continue;
          c.beginPath();
          c.arc(mx + l.x * sx, my + l.y * sy, 2.5, 0, Math.PI * 2);
          c.fill();
        }

        // Enemies & Boss
        for (const e of w.enemies) {
          if (!e.alive) continue;
          c.fillStyle = e.isBoss ? '#ef4444' : '#f97316';
          c.beginPath();
          c.arc(mx + e.x * sx, my + e.y * sy, e.isBoss ? 4.2 : 2.3, 0, Math.PI * 2);
          c.fill();
        }

        // Player dot
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.arc(mx + w.player.x * sx, my + w.player.y * sy, 3.2, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      resizeFnRef.current = null;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [initialZone]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full block touch-none select-none cursor-crosshair"
      onPointerDown={() => performAttack()}
    />
  );
});

function makeRaider(id: number, x: number, y: number): Enemy {
  return {
    id,
    x,
    y,
    vx: 0,
    vy: 0,
    hp: 95,
    maxHp: 95,
    speed: 105,
    radius: 20,
    isBoss: false,
    stateTimer: 0,
    attackCooldown: 1.2,
    telegraph: 0,
    telegraphX: x,
    telegraphY: y,
    hitFlash: 0,
    armorBreak: 0,
    homeX: x,
    homeY: y,
    alive: true,
  };
}

function makeBoss(id: number, x: number, y: number): Enemy {
  return {
    id,
    x,
    y,
    vx: 0,
    vy: 0,
    hp: 980,
    maxHp: 980,
    speed: 128,
    radius: 34,
    isBoss: true,
    stateTimer: 0,
    attackCooldown: 1.6,
    telegraph: 0,
    telegraphX: x,
    telegraphY: y,
    hitFlash: 0,
    armorBreak: 0,
    homeX: x,
    homeY: y,
    alive: true,
  };
}

function findNearestEnemy(
  w: { enemies: Enemy[] },
  x: number,
  y: number,
): Enemy | null {
  let best: Enemy | null = null;
  let bestD = Infinity;
  for (const e of w.enemies) {
    if (!e.alive) continue;
    const d = Math.hypot(e.x - x, e.y - y);
    if (d < bestD) {
      bestD = d;
      best = e;
    }
  }
  return best;
}

function drawPlayer(
  c: CanvasRenderingContext2D,
  p: {
    x: number;
    y: number;
    angle: number;
    shield: number;
    atkBuffTimer: number;
    stepPhase: number;
  },
  save: PlayerSave,
  time: number,
) {
  const cloakColor =
    save.equippedClothing === 'golden_falcon_cloak'
      ? '#d97706'
      : save.equippedClothing === 'guard_armor'
        ? '#0f766e'
        : '#e2e8f0';
  const trimColor =
    save.equippedClothing === 'golden_falcon_cloak'
      ? '#fef08a'
      : save.equippedClothing === 'guard_armor'
        ? '#5eead4'
        : '#f59e0b';
  const isLightning = save.equippedWeapon === 'lightning_sword';
  const bob = Math.sin(p.stepPhase) * 2.5;

  c.save();
  // Ground shadow
  c.fillStyle = 'rgba(0,0,0,0.42)';
  c.beginPath();
  c.ellipse(p.x, p.y + 18, 20, 9, 0, 0, Math.PI * 2);
  c.fill();

  // Attack buff ring
  if (p.atkBuffTimer > 0) {
    c.strokeStyle = 'rgba(234, 179, 8, 0.72)';
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(p.x, p.y + 6, 30 + Math.sin(time * 7) * 3, 0, Math.PI * 2);
    c.stroke();
  }

  // Muhammad shield dome
  if (p.shield > 0) {
    c.fillStyle = 'rgba(16, 185, 129, 0.16)';
    c.strokeStyle = '#34d399';
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(p.x, p.y, 34, 0, Math.PI * 2);
    c.fill();
    c.stroke();
  }

  // Burnous / Cloak body
  c.fillStyle = cloakColor;
  c.strokeStyle = trimColor;
  c.lineWidth = 2;
  c.beginPath();
  c.arc(p.x, p.y + bob, 19, 0, Math.PI * 2);
  c.fill();
  c.stroke();

  // Head / Shesh turban
  c.fillStyle = '#0f172a';
  c.beginPath();
  c.arc(p.x, p.y - 8 + bob, 10, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = trimColor;
  c.lineWidth = 2;
  c.stroke();

  // Equipped weapon pointing along facing angle
  c.save();
  c.translate(p.x, p.y + bob);
  c.rotate(p.angle);
  c.strokeStyle = isLightning ? '#38bdf8' : '#f1f5f9';
  c.lineWidth = isLightning ? 4.5 : 3.5;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(14, 6);
  c.lineTo(42, 6);
  c.stroke();
  if (isLightning) {
    c.strokeStyle = '#fef08a';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(18, 6);
    c.lineTo(28, 2);
    c.lineTo(35, 9);
    c.lineTo(44, 5);
    c.stroke();
  }
  c.restore();

  c.restore();
}

function drawEnemy(c: CanvasRenderingContext2D, e: Enemy, time: number) {
  c.save();
  c.fillStyle = 'rgba(0,0,0,0.44)';
  c.beginPath();
  c.ellipse(e.x, e.y + e.radius - 2, e.radius * 0.9, e.radius * 0.42, 0, 0, Math.PI * 2);
  c.fill();

  if (e.isBoss) {
    c.strokeStyle = 'rgba(239, 68, 68, 0.55)';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(e.x, e.y, e.radius + 9 + Math.sin(time * 5) * 3, 0, Math.PI * 2);
    c.stroke();
  }

  c.fillStyle = e.hitFlash > 0 ? '#fef3c7' : e.isBoss ? '#7f1d1d' : '#451a03';
  c.strokeStyle = e.armorBreak > 0 ? '#2dd4bf' : e.isBoss ? '#f59e0b' : '#f97316';
  c.lineWidth = e.isBoss ? 3.5 : 2;
  c.beginPath();
  c.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
  c.fill();
  c.stroke();

  // Turban / eyes
  c.fillStyle = '#090d16';
  c.beginPath();
  c.arc(e.x, e.y - e.radius * 0.3, e.radius * 0.42, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = e.isBoss ? '#fbbf24' : '#f87171';
  c.fillRect(e.x - 7, e.y - e.radius * 0.33, 4, 3);
  c.fillRect(e.x + 3, e.y - e.radius * 0.33, 4, 3);

  // Overhead HP bar
  const bw = e.isBoss ? 78 : 44;
  const bh = e.isBoss ? 7 : 5;
  const bx = e.x - bw / 2;
  const by = e.y - e.radius - 16;
  c.fillStyle = 'rgba(9, 13, 22, 0.85)';
  c.fillRect(bx, by, bw, bh);
  c.fillStyle = e.isBoss ? '#ef4444' : '#f97316';
  c.fillRect(bx, by, bw * Math.max(0, e.hp / e.maxHp), bh);

  c.restore();
}

function drawPalm(c: CanvasRenderingContext2D, p: PalmTree, time: number) {
  const sway = Math.sin(time * 1.4 + p.swayOffset) * 4;
  c.save();
  // Diagonal shadow
  c.fillStyle = 'rgba(0,0,0,0.22)';
  c.beginPath();
  c.ellipse(p.x + 28 * p.scale, p.y + 18 * p.scale, 34 * p.scale, 16 * p.scale, 0.2, 0, Math.PI * 2);
  c.fill();

  // Trunk
  c.strokeStyle = '#5c3c24';
  c.lineWidth = 10 * p.scale;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(p.x, p.y + 10);
  c.quadraticCurveTo(p.x + 8, p.y - 24 * p.scale, p.x + sway, p.y - 54 * p.scale);
  c.stroke();

  // Fronds
  const cx = p.x + sway;
  const cy = p.y - 54 * p.scale;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    c.strokeStyle = i % 2 === 0 ? '#15803d' : '#166534';
    c.lineWidth = 7 * p.scale;
    c.beginPath();
    c.moveTo(cx, cy);
    c.quadraticCurveTo(
      cx + Math.cos(a) * 26 * p.scale,
      cy + Math.sin(a) * 22 * p.scale - 6,
      cx + Math.cos(a) * 44 * p.scale,
      cy + Math.sin(a) * 32 * p.scale + 10,
    );
    c.stroke();
  }
  c.restore();
}

function roundRect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}
