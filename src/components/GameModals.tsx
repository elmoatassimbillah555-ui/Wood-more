import { useState } from 'react';
import {
  Check,
  Lock,
  MapPin,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import {
  ASSETS,
  SHOP_ITEMS,
  SUMMON_DEFS,
  UI_TEXT,
  VEHICLES,
  ZONES,
  computePlayerStats,
} from '../game/data';
import type {
  ActiveModal,
  LangCode,
  PlayerSave,
  ShopCategory,
  ShopItem,
  SummonId,
  ZoneId,
} from '../game/types';
import { ItemArtwork, VehicleArtwork } from './ItemArtwork';

interface GameModalsProps {
  modal: Exclude<ActiveModal, null | 'voice'>;
  save: PlayerSave;
  lang: LangCode;
  onClose: () => void;
  onBuyOrEquip: (item: ShopItem) => void;
  onDrinkTea: () => void;
  onVehicleAction: (vehicleId: string) => void;
  onTravel: (zoneId: ZoneId) => void;
  onOpenCity3D: () => void;
  onUpdateSave: (patch: Partial<PlayerSave>) => void;
  onResetSave: () => void;
}

export function GameModals({
  modal,
  save,
  lang,
  onClose,
  onBuyOrEquip,
  onDrinkTea,
  onVehicleAction,
  onTravel,
  onOpenCity3D,
  onUpdateSave,
  onResetSave,
}: GameModalsProps) {
  const t = UI_TEXT[lang];
  const stats = computePlayerStats(save);
  const [shopTab, setShopTab] = useState<ShopCategory>('clothing');
  const [confirmReset, setConfirmReset] = useState(false);

  const modalTitle =
    modal === 'shop'
      ? t.shop
      : modal === 'garage'
        ? t.garage
        : modal === 'character'
          ? t.character
          : modal === 'map'
            ? t.map
            : modal === 'profile'
              ? t.profile
              : t.settings;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/68 backdrop-blur-sm p-2.5 sm:p-4 safe-x"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="glass-panel-gold neon-gold-ring rounded-2xl w-full max-w-4xl max-h-[88dvh] flex flex-col overflow-hidden animate-modal-enter">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-3 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <h2 className="font-display text-lg sm:text-xl font-bold text-amber-200 truncate">
              {modalTitle}
            </h2>
            {modal === 'shop' && (
              <span className="text-xs sm:text-sm font-bold text-amber-300 tabular-nums whitespace-nowrap">
                {save.gold.toLocaleString()} {t.currency}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            aria-label={t.close}
            className="w-10 h-10 rounded-xl bg-white/6 hover:bg-white/14 flex items-center justify-center text-slate-200 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto scrollbar-thin p-4 sm:p-5">
          {modal === 'shop' && (
            <div className="space-y-4">
              <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-950/60 border border-white/8 overflow-x-auto">
                {(['clothing', 'weapons', 'skills', 'food'] as ShopCategory[]).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setShopTab(cat)}
                    className={`flex-1 min-w-[88px] px-3 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
                      shopTab === cat
                        ? 'bg-amber-500 text-slate-950 shadow-sm'
                        : 'text-slate-300 hover:text-white hover:bg-white/6'
                    }`}
                  >
                    {t.categories[cat]}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {SHOP_ITEMS.filter((item) => item.category === shopTab).map((item) => {
                  const isOwned = save.ownedItems.includes(item.id);
                  const isEquipped =
                    save.equippedClothing === item.id || save.equippedWeapon === item.id;
                  const skillLvl = save.skillLevels[item.id] || 0;
                  const isMaxed = item.maxLevel ? skillLvl >= item.maxLevel : false;
                  const skillPrice =
                    item.category === 'skills'
                      ? Math.round(item.price * (1 + skillLvl * 0.45))
                      : item.price;
                  const canAfford = save.gold >= skillPrice;

                  return (
                    <div
                      key={item.id}
                      className="rounded-xl bg-slate-900/65 border border-white/10 p-3.5 flex flex-col justify-between gap-3"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-14 h-14 rounded-xl bg-slate-950/75 border border-white/8 flex items-center justify-center shrink-0">
                          <ItemArtwork icon={item.icon} size={42} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-display font-bold text-sm sm:text-base text-white truncate">
                            {item.name[lang]}
                          </h3>
                          <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                            {item.desc[lang]}
                          </p>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1.5 text-[11px] font-semibold text-amber-300 tabular-nums">
                            {item.atkBonus && <span>+{item.atkBonus} {t.stats.atk}</span>}
                            {item.defBonus && <span>+{item.defBonus} {t.stats.def}</span>}
                            {item.maxHpBonus && <span>+{item.maxHpBonus} {t.stats.hp}</span>}
                            {item.speedBonus && <span>+{item.speedBonus} {t.stats.spd}</span>}
                            {item.category === 'skills' && item.maxLevel && (
                              <span className="text-teal-300">
                                {skillLvl}/{item.maxLevel}
                              </span>
                            )}
                            {item.category === 'food' && (
                              <span className="text-emerald-300">
                                {t.teaStock}: {save.mintTeaCount}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {item.category === 'food' ? (
                          <>
                            <button
                              onClick={() => onBuyOrEquip(item)}
                              disabled={!canAfford}
                              className="flex-1 py-2 px-3 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 text-xs sm:text-sm font-bold tabular-nums cursor-pointer transition-colors whitespace-nowrap"
                            >
                              {t.buy} · {item.price} {t.currency}
                            </button>
                            <button
                              onClick={onDrinkTea}
                              disabled={save.mintTeaCount <= 0}
                              className="py-2 px-3 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/35 disabled:opacity-40 text-emerald-200 text-xs font-bold cursor-pointer whitespace-nowrap"
                            >
                              {t.drinkTea}
                            </button>
                          </>
                        ) : item.category === 'skills' ? (
                          <button
                            onClick={() => onBuyOrEquip(item)}
                            disabled={isMaxed || !canAfford}
                            className="w-full py-2 px-3 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 text-xs sm:text-sm font-bold tabular-nums cursor-pointer transition-colors whitespace-nowrap"
                          >
                            {isMaxed
                              ? t.maxed
                              : `${t.upgrade} · ${skillPrice} ${t.currency}`}
                          </button>
                        ) : isEquipped ? (
                          <div className="w-full py-2 px-3 rounded-lg bg-emerald-500/18 border border-emerald-400/35 text-emerald-200 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5">
                            <Check className="w-4 h-4" />
                            <span>{t.equipped}</span>
                          </div>
                        ) : isOwned ? (
                          <button
                            onClick={() => onBuyOrEquip(item)}
                            className="w-full py-2 px-3 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs sm:text-sm font-bold cursor-pointer transition-colors whitespace-nowrap"
                          >
                            {t.equip}
                          </button>
                        ) : (
                          <button
                            onClick={() => onBuyOrEquip(item)}
                            disabled={!canAfford}
                            className="w-full py-2 px-3 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 text-xs sm:text-sm font-bold tabular-nums cursor-pointer transition-colors whitespace-nowrap"
                          >
                            {t.buy} · {item.price} {t.currency}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {modal === 'garage' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {VEHICLES.map((v) => {
                const owned = save.ownedVehicles.includes(v.id);
                const equipped = save.equippedVehicle === v.id;
                const canAfford = !v.price || save.gold >= v.price;
                return (
                  <div
                    key={v.id}
                    className="rounded-xl bg-slate-900/65 border border-white/10 p-4 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="h-24 rounded-xl bg-slate-950/75 border border-white/8 flex items-center justify-center mb-3">
                        <VehicleArtwork id={v.id} size={58} />
                      </div>
                      <h3 className="font-display font-bold text-base text-white">{v.name[lang]}</h3>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">{v.desc[lang]}</p>
                      <div className="text-xs font-semibold text-amber-300 mt-2 tabular-nums">
                        +{v.speedBonus} {t.stats.spd}
                      </div>
                    </div>

                    {v.comingSoon ? (
                      <div className="w-full py-2 px-3 rounded-lg bg-white/6 border border-white/12 text-slate-300 text-xs font-bold flex items-center justify-center gap-1.5">
                        <Lock className="w-3.5 h-3.5" />
                        <span>{t.comingSoon}</span>
                      </div>
                    ) : equipped ? (
                      <div className="w-full py-2 px-3 rounded-lg bg-emerald-500/18 border border-emerald-400/35 text-emerald-200 text-xs font-bold flex items-center justify-center gap-1.5">
                        <Check className="w-4 h-4" />
                        <span>{t.equipped}</span>
                      </div>
                    ) : owned ? (
                      <button
                        onClick={() => onVehicleAction(v.id)}
                        className="w-full py-2 px-3 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold cursor-pointer"
                      >
                        {t.equip}
                      </button>
                    ) : (
                      <button
                        onClick={() => onVehicleAction(v.id)}
                        disabled={!canAfford}
                        className="w-full py-2 px-3 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 text-xs font-bold tabular-nums cursor-pointer"
                      >
                        {t.buy} · {v.price} {t.currency}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {modal === 'character' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-5 rounded-xl bg-slate-900/65 border border-white/10 p-4 space-y-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-white">{save.playerName}</h3>
                  <p className="text-xs text-slate-300">
                    {t.levelLabel} {save.level} · {t.zoneLabel}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <StatBlock icon={<Swords className="w-4 h-4 text-amber-400" />} label={t.stats.atk} value={stats.atk} />
                  <StatBlock icon={<Shield className="w-4 h-4 text-teal-400" />} label={t.stats.def} value={stats.def} />
                  <StatBlock icon={<Sparkles className="w-4 h-4 text-emerald-400" />} label={t.stats.hp} value={stats.maxHp} />
                  <StatBlock icon={<Zap className="w-4 h-4 text-yellow-300" />} label={t.stats.spd} value={Math.round(stats.speed)} />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {[save.equippedClothing, save.equippedWeapon].map((eqId) => {
                    const item = SHOP_ITEMS.find((i) => i.id === eqId);
                    if (!item) return null;
                    return (
                      <div key={eqId} className="rounded-xl bg-slate-950/65 border border-white/8 p-2.5 text-center">
                        <div className="flex justify-center mb-1">
                          <ItemArtwork icon={item.icon} size={38} />
                        </div>
                        <div className="text-xs font-bold text-slate-100 truncate">{item.name[lang]}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="md:col-span-7 space-y-2.5">
                <h3 className="font-display text-sm font-bold text-amber-200">{t.summonsTitle}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(['khaled', 'youssef', 'muhammad', 'bayt_hadj'] as SummonId[]).map((sid) => {
                    const sd = SUMMON_DEFS[sid];
                    const cd = Math.round(sd.cooldownSec * stats.cooldownScale);
                    return (
                      <div
                        key={sid}
                        className="rounded-xl bg-slate-900/65 border border-white/10 p-2.5 flex items-center gap-3"
                      >
                        <img
                          src={sd.portrait}
                          alt={sd.name[lang]}
                          referrerPolicy="no-referrer"
                          className="w-14 h-14 rounded-xl object-cover shrink-0 bg-slate-800"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="font-display font-bold text-sm text-white truncate">
                            {sd.name[lang]}
                          </div>
                          <div className="text-xs text-slate-300 truncate">{sd.role[lang]}</div>
                          {sd.quote && (
                            <div className="text-[11px] text-amber-200/85 italic mt-0.5 line-clamp-1">
                              "{sd.quote[lang]}"
                            </div>
                          )}
                          <div className="text-[11px] font-bold mt-1 tabular-nums" style={{ color: sd.accent }}>
                            {cd}s
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {modal === 'map' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
              <div className="md:col-span-7 relative rounded-xl overflow-hidden border border-amber-400/20 min-h-[240px] bg-slate-950">
                <img
                  src={ASSETS.heroBg}
                  alt={t.zoneLabel}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover opacity-55"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-slate-950/50" />
                {ZONES.map((z) => {
                  const active = save.zoneId === z.id;
                  return (
                    <button
                      key={z.id}
                      onClick={() => {
                        if (!z.locked) onTravel(z.id);
                      }}
                      disabled={z.locked}
                      style={{ left: `${z.mapX}%`, top: `${z.mapY}%` }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 whitespace-nowrap transition-transform cursor-pointer ${
                        z.locked
                          ? 'bg-slate-900/80 border border-white/15 text-slate-400 cursor-not-allowed'
                          : active
                            ? 'bg-amber-500 text-slate-950 scale-105 shadow-lg'
                            : 'bg-slate-900/88 hover:scale-105 border border-amber-300/45 text-amber-100'
                      }`}
                    >
                      {z.locked ? <Lock className="w-3 h-3" /> : <MapPin className="w-3 h-3" />}
                      <span>{z.name[lang]}</span>
                    </button>
                  );
                })}
              </div>

              <div className="md:col-span-5 space-y-2">
                {ZONES.map((z) => (
                  <div
                    key={z.id}
                    className="rounded-xl bg-slate-900/65 border border-white/10 p-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="font-display font-bold text-sm text-white truncate">
                        {z.name[lang]}
                      </div>
                      <div className="text-xs text-slate-300 truncate">{z.desc[lang]}</div>
                    </div>
                    {z.locked ? (
                      <span className="text-xs font-bold text-slate-400 whitespace-nowrap shrink-0">
                        {t.lockedZone}
                      </span>
                    ) : (
                      <button
                        onClick={() => onTravel(z.id)}
                        className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {t.travel}
                      </button>
                    )}
                  </div>
                ))}
                <button
                  onClick={() => {
                    onClose();
                    onOpenCity3D();
                  }}
                  className="w-full rounded-xl bg-gradient-to-r from-sky-500/25 to-teal-500/25 hover:from-sky-500/35 hover:to-teal-500/35 border border-sky-400/45 p-3 flex items-center justify-between gap-3 text-start transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="font-display font-bold text-sm text-sky-200 truncate">
                      {t.city3dBtn}
                    </div>
                    <div className="text-xs text-slate-300 truncate">{t.city3dHint}</div>
                  </div>
                  <span className="px-3 py-1.5 rounded-lg bg-sky-400 text-slate-950 text-xs font-extrabold whitespace-nowrap shrink-0">
                    3D
                  </span>
                </button>
              </div>
            </div>
          )}

          {modal === 'profile' && (
            <div className="max-w-xl mx-auto space-y-4">
              <div className="flex items-center gap-4">
                <img
                  src={ASSETS.summonMuhammad}
                  alt={save.playerName}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-2xl object-cover border border-amber-400/40 bg-slate-800 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <label className="block text-xs text-slate-400 mb-1">{t.nameLabel}</label>
                  <input
                    type="text"
                    maxLength={24}
                    value={save.playerName}
                    onChange={(e) => onUpdateSave({ playerName: e.target.value })}
                    className="w-full rounded-xl bg-slate-950/75 border border-white/15 px-3 py-2 text-sm font-bold text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="rounded-xl bg-slate-900/65 border border-white/10 p-4 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-amber-300">
                    {t.levelLabel} {save.level}
                  </span>
                  <span className="text-slate-300 tabular-nums">
                    {save.xp} / {save.level * 120} XP
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-950 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 to-teal-400 transition-all"
                    style={{ width: `${Math.min(100, (save.xp / (save.level * 120)) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-center">
                <div className="rounded-xl bg-slate-900/65 border border-white/10 p-3">
                  <div className="font-display text-xl font-extrabold text-amber-300 tabular-nums">
                    {save.antarWins}
                  </div>
                  <div className="text-[11px] text-slate-300 mt-0.5">{t.winsLabel}</div>
                </div>
                <div className="rounded-xl bg-slate-900/65 border border-white/10 p-3">
                  <div className="font-display text-xl font-extrabold text-teal-300 tabular-nums">
                    {save.raidersDefeated}
                  </div>
                  <div className="text-[11px] text-slate-300 mt-0.5">{t.raidersLabel}</div>
                </div>
                <div className="rounded-xl bg-slate-900/65 border border-white/10 p-3">
                  <div className="font-display text-xl font-extrabold text-emerald-300 tabular-nums">
                    {save.totalSummons}
                  </div>
                  <div className="text-[11px] text-slate-300 mt-0.5">{t.summonsCountLabel}</div>
                </div>
                <div className="rounded-xl bg-slate-900/65 border border-white/10 p-3">
                  <div className="font-display text-xl font-extrabold text-yellow-300 tabular-nums">
                    {save.lanternsCollected}
                  </div>
                  <div className="text-[11px] text-slate-300 mt-0.5">{t.lanternsLabel}</div>
                </div>
                <div className="rounded-xl bg-slate-900/65 border border-white/10 p-3 col-span-2 sm:col-span-1">
                  <div className="font-display text-xl font-extrabold text-sky-300 tabular-nums">
                    {save.goalsScored}
                  </div>
                  <div className="text-[11px] text-slate-300 mt-0.5">{t.goalsLabel}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="rounded-xl bg-slate-950/55 border border-white/10 p-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-display text-sm font-bold text-slate-200 truncate">{t.clansTitle}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{t.clansDesc}</div>
                  </div>
                  <span className="text-[11px] font-bold text-amber-300/80 whitespace-nowrap shrink-0 flex items-center gap-1">
                    <Lock className="w-3 h-3" />
                    {t.comingSoon}
                  </span>
                </div>
                <div className="rounded-xl bg-slate-950/55 border border-white/10 p-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-display text-sm font-bold text-slate-200 truncate">{t.rankingTitle}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{t.rankingDesc}</div>
                  </div>
                  <span className="text-[11px] font-bold text-amber-300/80 whitespace-nowrap shrink-0 flex items-center gap-1">
                    <Lock className="w-3 h-3" />
                    {t.comingSoon}
                  </span>
                </div>
              </div>
            </div>
          )}

          {modal === 'settings' && (
            <div className="max-w-xl mx-auto space-y-3.5">
              {/* Language */}
              <div className="rounded-xl bg-slate-900/65 border border-white/10 p-3.5 flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm font-bold text-white">اللغة / Language</span>
                <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-950/75">
                  {(['AR', 'DZ', 'FR', 'EN'] as LangCode[]).map((code) => (
                    <button
                      key={code}
                      onClick={() => onUpdateSave({ lang: code })}
                      className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                        save.lang === code ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {code}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sound */}
              <div className="rounded-xl bg-slate-900/65 border border-white/10 p-3.5 flex items-center justify-between gap-3">
                <span className="text-sm font-bold text-white">{t.sound}</span>
                <button
                  onClick={() => onUpdateSave({ soundEnabled: !save.soundEnabled })}
                  className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 cursor-pointer ${
                    save.soundEnabled
                      ? 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-200'
                      : 'bg-white/6 border border-white/12 text-slate-300'
                  }`}
                >
                  {save.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  <span>{save.soundEnabled ? 'ON' : 'OFF'}</span>
                </button>
              </div>

              {/* Graphics Quality */}
              <div className="rounded-xl bg-slate-900/65 border border-white/10 p-3.5 flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm font-bold text-white">{t.quality}</span>
                <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-950/75">
                  <button
                    onClick={() => onUpdateSave({ graphicsQuality: '720p' })}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer whitespace-nowrap ${
                      save.graphicsQuality === '720p' ? 'bg-amber-500 text-slate-950' : 'text-slate-300'
                    }`}
                  >
                    {t.quality720}
                  </button>
                  <button
                    onClick={() => onUpdateSave({ graphicsQuality: 'balanced' })}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer whitespace-nowrap ${
                      save.graphicsQuality === 'balanced' ? 'bg-amber-500 text-slate-950' : 'text-slate-300'
                    }`}
                  >
                    {t.qualityBalanced}
                  </button>
                </div>
              </div>

              {/* Touch size */}
              <div className="rounded-xl bg-slate-900/65 border border-white/10 p-3.5 flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm font-bold text-white">{t.touchSize}</span>
                <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-950/75">
                  <button
                    onClick={() => onUpdateSave({ compactTouch: false })}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer whitespace-nowrap ${
                      !save.compactTouch ? 'bg-amber-500 text-slate-950' : 'text-slate-300'
                    }`}
                  >
                    {t.touchNormal}
                  </button>
                  <button
                    onClick={() => onUpdateSave({ compactTouch: true })}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer whitespace-nowrap ${
                      save.compactTouch ? 'bg-amber-500 text-slate-950' : 'text-slate-300'
                    }`}
                  >
                    {t.touchCompact}
                  </button>
                </div>
              </div>

              {/* Reset save */}
              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => {
                    if (!confirmReset) {
                      setConfirmReset(true);
                      window.setTimeout(() => setConfirmReset(false), 3200);
                      return;
                    }
                    setConfirmReset(false);
                    onResetSave();
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors ${
                    confirmReset
                      ? 'bg-rose-600 text-white'
                      : 'bg-rose-500/15 border border-rose-400/35 text-rose-200 hover:bg-rose-500/25'
                  }`}
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{confirmReset ? t.resetConfirm : t.resetSave}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatBlock({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="rounded-xl bg-slate-950/65 border border-white/8 px-3 py-2 flex items-center justify-between">
      <div className="flex items-center gap-1.5 text-xs text-slate-300">
        {icon}
        <span>{label}</span>
      </div>
      <span className="font-display text-base font-bold text-white tabular-nums">{value}</span>
    </div>
  );
}
