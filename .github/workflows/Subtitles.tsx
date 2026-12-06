import React from 'react';
import {useCurrentFrame, useVideoConfig, AbsoluteFill} from 'remotion';
import {TL} from './timeline';
import {clamp, noise1} from './lib';

export const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  let idx = -1;
  for (let i = 0; i < TL.lines.length; i++) if (TL.lines[i].start <= t + 0.04) idx = i; else break;
  if (idx < 0) return null;
  const line = TL.lines[idx];
  if (t > line.end + 0.9) return null;
  const a = clamp((t - line.start + 0.04) / 0.12) * clamp((line.end + 0.9 - t) / 0.3);
  const words = line.text.split(' ');
  const shout = line.shout;
  const sh = shout ? noise1(t * 40, 2) * 4 : 0;
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 70, pointerEvents: 'none'}}>
      <div style={{
        maxWidth: 1560, textAlign: 'center', opacity: a, transform: `translate(${sh}px, ${-sh}px) scale(${0.96 + 0.04 * a})`,
        fontFamily: shout ? 'Anton, Impact, sans-serif' : 'Poppins, sans-serif', fontWeight: 700,
        fontSize: shout ? 96 : 54, lineHeight: 1.25, color: shout ? '#ff3b30' : '#fff', letterSpacing: shout ? 4 : 0,
        WebkitTextStroke: shout ? '3px #000' : '2.5px #000', paintOrder: 'stroke fill', textShadow: '0 6px 18px rgba(0,0,0,0.65)',
      }}>
        {words.map((w, i) => (
          <span key={i} style={{opacity: shout || t >= line.wordStarts[i] - 0.02 ? 1 : 0.45}}>{w}{i < words.length - 1 ? ' ' : ''}</span>
        ))}
      </div>
    </AbsoluteFill>
  );
};
