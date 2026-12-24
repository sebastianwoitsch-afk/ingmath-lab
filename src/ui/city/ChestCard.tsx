/** Inhalt einer Truhe: vor der Expedition als Zeile, danach als Karte mit der Wahl „Rabatt oder Münzen“. */
import { cashVoucher, decorById, findById, roofById, PAGES, type ChestResult, type Reward } from '@core/city';
import { useState } from 'react';
import { useApp } from '../../app/context';
import { Button } from '../primitives';
import { Art } from './art/Art';
import { decorShapes } from './art/decor';
import { houseShapes } from './art/houses';
import { Coins, fmt } from './coins';

export const DecorArt = ({ id, className = '' }: { id: string; className?: string }) => (
  <svg viewBox="-28 -38 56 56" className={className} aria-hidden>
    <Art shapes={decorShapes(id)} />
  </svg>
);
export const RoofArt = ({ color, age, className = '' }: { color: string; age: number; className?: string }) => (
  <svg viewBox="-28 -36 56 56" className={className} aria-hidden>
    <Art shapes={houseShapes(2, age, { roof: color })} />
  </svg>
);

export function rewardText(r: Reward): string {
  switch (r.kind) {
    case 'decor':
      return `Schmuck: ${decorById(r.id)?.name}`;
    case 'roof':
      return `Seltenes Dach: ${roofById(r.id)?.name}`;
    case 'voucher':
      return `${r.percent} % Rabatt auf ein Schema oder ${fmt(r.coins)} Münzen`;
    case 'coins':
      return `${fmt(r.coins)} Münzen`;
    case 'find':
      return `Fundstück: ${findById(r.id)?.title}`;
  }
}

export function RewardIcon({ r, age, className = 'h-10 w-10' }: { r: Reward; age: number; className?: string }) {
  if (r.kind === 'decor') return <DecorArt id={r.id} className={className} />;
  if (r.kind === 'roof') return <RoofArt color={roofById(r.id)!.color} age={age} className={className} />;
  return (
    <span className={`flex items-center justify-center text-2xl ${className}`} aria-hidden>
      {r.kind === 'find' ? findById(r.id)?.icon : r.kind === 'coins' ? <Coins n={0} className="[&]:text-[0px] [&_svg]:h-7 [&_svg]:w-7" /> : '🏷️'}
    </span>
  );
}

export function ChestCard({ chest }: { chest: ChestResult }) {
  const { city, updateCity } = useApp();
  const [cashed, setCashed] = useState(false);
  const r = chest.reward;
  const town = city?.name ?? 'Numera';
  return (
    <>
      <div className="w-full rounded-2xl border border-violet/40 bg-violet/10 p-3 text-left text-sm" data-testid="chest">
        <div className="flex items-center gap-3">
          <RewardIcon r={r} age={city?.age ?? 0} className="h-14 w-14 shrink-0" />
          <div className="min-w-0">
            <div className="font-semibold">In der Truhe</div>
            <div>{cashed && r.kind === 'voucher' ? `${fmt(r.coins)} Münzen` : rewardText(r)}</div>
          </div>
        </div>
        {r.kind === 'find' && <p className="mt-2 text-muted">{findById(r.id)?.text}</p>}
        {r.kind === 'decor' && <p className="mt-1 text-xs text-muted">Liegt im Lager. Aufstellen kannst du ihn im Viertel über „Gestalten“.</p>}
        {r.kind === 'roof' && <p className="mt-1 text-xs text-muted">Ab jetzt gratis für jedes deiner Häuser. Du findest es am Haus unter „Aussehen“.</p>}
        {r.kind === 'voucher' && !cashed && (
          <>
            <p className="mt-1 text-xs text-muted">Der Rabatt liegt im Archiv. Tauschen kannst du ihn dort auch später, der Betrag bleibt gleich.</p>
            <Button
              tone="ghost"
              className="mt-2 w-full text-sm"
              onClick={() => {
                setCashed(true);
                void updateCity((c) => cashVoucher(c, r));
              }}
              data-testid="cash"
            >
              Lieber <Coins n={r.coins} /> nehmen
            </Button>
          </>
        )}
      </div>
      {chest.set && (
        <p className="w-full rounded-2xl border border-[#d99a1c]/50 bg-[#f5c451]/10 p-3 text-left text-sm" data-testid="set-done">
          🏺 <b>Set „{chest.set.title}“ ist vollständig.</b> {chest.set.figure} zieht in die Stadt.
        </p>
      )}
      {chest.page && (
        <div className="w-full rounded-2xl border border-line bg-surface p-3 text-left text-sm" data-testid="page">
          <div className="text-xs font-semibold text-muted">
            Stadtchronik, Seite {chest.page} von {PAGES.length}
          </div>
          <p className="mt-1 italic">{PAGES[chest.page - 1]!.replace('{stadt}', town)}</p>
        </div>
      )}
    </>
  );
}
