import React from 'react';
import {Room} from '../worlds';
import {Bed, Clock} from '../art/Props';
import {Door, DoorProps} from '../art/Door';
import {Vignette} from '../fx';

/** Yatak odası: yatak + komodin saati + (isteğe bağlı) kapı. Birden fazla sahne kullanır. */
export const Bedroom: React.FC<{
  t: number; dim?: number; sky?: 'night' | 'day' | 'void'; door?: Partial<DoorProps> | null; clock?: string; clockGlow?: number;
  bedChildren?: React.ReactNode; blanket?: boolean; children?: React.ReactNode; blanketFrom?: number; noBed?: boolean; vignette?: number;
}> = ({t, dim = 0.5, sky = 'night', door = null, clock = '03:17', clockGlow = 1, bedChildren, blanket = true, children, blanketFrom = 0, noBed = false, vignette = 0.5}) => (
  <Room theme="old" t={t} dim={0} skyKind={sky}>
    <Clock x={330} y={730} time={clock} glow={clockGlow} />
    {!noBed && <Bed x={760} y={930} blanket={blanket} blanketFrom={blanketFrom}>{bedChildren}</Bed>}
    {door && <Door x={1190} y={860} w={190} h={330} {...door} />}
    <rect width={1920} height={1080} fill="#060a1c" opacity={dim} />
    {/* ışıklar: saatin kırmızı parıltısı */}
    <ellipse cx={330} cy={640} rx={170} ry={120} fill="#ff2a2a" opacity={0.07 * clockGlow} />
    {children}
    <Vignette strength={vignette} />
  </Room>
);
