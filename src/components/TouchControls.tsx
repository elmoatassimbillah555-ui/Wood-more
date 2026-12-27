import { useRef, useState } from 'react';
import { Coffee, Flame, Sparkles, Swords, Wind } from 'lucide-react';
import { SUMMON_DEFS, UI_TEXT } from '../game/data';
import type { HudSnapshot, LangCode, SummonId } from '../game/types';

interface TouchControlsProps {
  lang: LangCode;
  hud: HudSnapshot;
  teaCount: number;
  compact: boolean;
  onJoystick: (dx: number, dy: number) => void;
  onAttack: () => void;
  onDash: () => void;
  onWave: () => void;
  onSummon: (id: SummonId) => void;
  onFinisher: () => void;
  onDrinkTea: () => void;
}

export function TouchControls({
  lang,
  hud,
  teaCount,
  compact,
  onJoystick,
  onAttack,
  onDash,
  onWave,
  onSummon,
  onFinisher,
  onDrinkTea,
}: TouchControlsProps) {
  const t = UI_TEXT[lang];
  const baseRef = useRef<HTMLDivElement | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const activePointerRef = useRef<number | null>(null);

  const stickSize = compact ? 98 : 116;
  const maxR = stickSize * 0.34;

  const updateStick = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxR);
    const nx = dist > 0 ? dx / dist : 0;
    const ny = dist > 0 ? dy / dist : 0;
    setKnob({ x: nx * clamped, y: ny * clamped });
    onJoystick(nx * (clamped / maxR), ny * (clamped / maxR));
  };

  const resetStick = () => {
    activePointerRef.current = null;
    setKnob({ x: 0, y: 0 });
    onJoystick(0, 0);
  };

  return (
    <div dir="ltr" className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex items-end justify-between px-3 sm:px-5 pb-3 safe-bottom safe-x gap-2">
      {/* Left Thumbstick */}
      <div
        ref={baseRef}
        onPointerDown={(e) => {
          e.stopPropagation();
          activePointerRef.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateStick(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (activePointerRef.current === e.pointerId) {
            updateStick(e.clientX, e.clientY);
          }
        }}
        onPointerUp={resetStick}
        onPointerCancel={resetStick}
        style={{ width: stickSize, height: stickSize }}
        className="pointer-events-auto relative rounded-full bg-slate-950/55 border border-amber-300/28 backdrop-blur-sm touch-none shrink-0 flex items-center justify-center"
      >
        <div className="w-2/5 h-2/5 rounded-full border border-white/10" />
        <div
          style={{
            transform: `translate(${knob.x}px, ${knob.y}px)`,
            width: compact ? 42 : 48,
            height: compact ? 42 : 48,
          }}
          className="absolute rounded-full bg-gradient-to-br from-amber-400/85 to-amber-600/85 border border-amber-100/60 shadow-lg"
        />
      </div>

      {/* Center Summon Bar */}
      <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-0.5">
        {(['khaled', 'youssef', 'muhammad', 'bayt_hadj'] as SummonId[]).map((sid) => {
          const sd = SUMMON_DEFS[sid];
          const cd = hud.summonCooldowns[sid];
          const ready = cd <= 0;
          const btnSize = compact ? 'w-12 h-12' : 'w-14 h-14 sm:w-16 sm:h-16';
          return (
            <button
              key={sid}
              onClick={() => onSummon(sid)}
              disabled={!ready}
              title={`${sd.name[lang]} (${sd.cooldownSec}s)`}
              style={{ borderColor: ready ? sd.accent : 'rgba(255,255,255,0.14)' }}
              className={`relative ${btnSize} rounded-xl border-2 overflow-hidden bg-slate-950/80 transition-transform active:scale-95 cursor-pointer disabled:cursor-not-allowed shrink-0`}
            >
              <img
                src={sd.portrait}
                alt={sd.name[lang]}
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover ${ready ? 'opacity-100' : 'opacity-35 grayscale'}`}
              />
              {!ready && (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-950/55 font-display text-sm sm:text-base font-extrabold text-amber-200 tabular-nums">
                  {Math.ceil(cd)}
                </div>
              )}
              <span className="absolute bottom-0 inset-x-0 bg-black/70 text-[9px] font-bold text-white text-center leading-tight truncate px-0.5">
                {sd.hotkey}
              </span>
            </button>
          );
        })}
      </div>

      {/* Right Action Buttons */}
      <div className="pointer-events-auto flex items-end gap-2 shrink-0">
        <div className="flex flex-col items-end gap-2">
          {hud.finisherReady && (
            <button
              onClick={onFinisher}
              className="px-3 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-rose-600 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 shadow-lg animate-pulse cursor-pointer whitespace-nowrap"
            >
              <Flame className="w-4 h-4" />
              <span>{t.finisher}</span>
            </button>
          )}
          <div className="flex items-center gap-2">
            <button
              onClick={onDrinkTea}
              disabled={teaCount <= 0}
              className="relative w-11 h-11 rounded-full bg-emerald-950/85 border border-emerald-400/50 text-emerald-200 flex flex-col items-center justify-center active:scale-95 disabled:opacity-40 cursor-pointer"
              aria-label={t.drinkTea}
            >
              <Coffee className="w-4 h-4" />
              <span className="text-[10px] font-bold tabular-nums leading-none mt-0.5">{teaCount}</span>
            </button>
            <button
              onClick={onWave}
              disabled={!hud.waveReady}
              className="relative w-11 h-11 rounded-full bg-sky-950/85 border border-sky-400/60 text-sky-200 flex flex-col items-center justify-center active:scale-95 disabled:opacity-40 cursor-pointer"
              aria-label={t.wave}
              title={`${t.wave} (40)`}
            >
              <Sparkles className="w-4 h-4" />
              <span className="text-[9px] font-bold leading-none mt-0.5">{t.wave}</span>
            </button>
            <button
              onClick={onDash}
              className="w-11 h-11 rounded-full bg-slate-900/85 border border-teal-400/50 text-teal-200 flex items-center justify-center active:scale-95 cursor-pointer"
              aria-label={t.dash}
            >
              <Wind className="w-5 h-5" />
            </button>
          </div>
        </div>

        <button
          onPointerDown={(e) => {
            e.preventDefault();
            onAttack();
          }}
          className={`${
            compact ? 'w-16 h-16' : 'w-20 h-20'
          } rounded-full bg-gradient-to-br from-amber-400 to-orange-600 border-2 border-amber-100/80 text-slate-950 flex flex-col items-center justify-center shadow-xl active:scale-92 transition-transform cursor-pointer`}
          aria-label={t.attack}
        >
          <Swords className={compact ? 'w-6 h-6' : 'w-7 h-7'} />
          <span className="text-[10px] font-extrabold mt-0.5">{t.attack}</span>
        </button>
      </div>
    </div>
  );
}
