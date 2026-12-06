import React from 'react';
import {SceneDef, You, DogA, Beast, GY, walkPh, runPh} from '../kit';
import {Person, YOU} from '../art/Person';
import {Door} from '../art/Door';
import {Prints, Shade, Wolf, Snowball} from '../art/Props';
import {Bedroom} from './bedroom';
import {Room, ForestBG, SnowBG} from '../worlds';
import {Cam, Snow, Vignette, Flash, Eyes, Fog} from '../fx';
import {kf, kfe, clamp, win, noise1, W, H, lerp, ease} from '../lib';

const ROOM_Y = 985;

export const part1: SceneDef[] = [
  {
    id: 'wake', from: 'You wake up one morning and notice something strange.',
    render: (c) => {
      const lean = kfe(c.t, [1.6, 3.0], [-90, -6]);
      const lying = c.t < 3.0;
      return (
        <Cam u={c.u} t={c.t} z0={1.0} z1={1.08} ox={800} oy={640}>
          <Bedroom t={c.t} dim={0.55} clockGlow={1} bedChildren={
            <></>
          }>
            {/* kişi yatakta (örtünün üstüne çiziliyor, örtü kalçadan aşağıyı kapatır) */}
            <g>
              <Person x={880} y={877} s={1.35} {...YOU} pose="stand" eyesClosed={c.t < 1.2} mouth="none"
                limbs={{legF: 90, kneeF: 2, legB: 88, kneeB: 2, lean, armF: lying ? 6 : 40, elbowF: lying ? 8 : 60, armB: lying ? -8 : 30, elbowB: lying ? 8 : 50, bodyY: 0}} />
              <path d="M840 704 q60 -26 150 -10 t170 6 q40 6 40 30 v70 h-360z" fill="#3f6fb0" />
              <path d="M840 704 q60 -26 150 -10 t170 6 q40 6 40 24 v10 h-360z" fill="#5a8bd0" />
            </g>
          </Bedroom>
        </Cam>
      );
    },
  },
  {
    id: 'doorAppears', from: 'There’s a door in your house that you’ve never seen before.',
    render: (c) => {
      const tD = c.cue('There’s a door in your house that you’ve never seen before.') + 0.8;
      const a = kfe(c.t, [tD, tD + 1.4], [0, 1]);
      const pulse = 0.6 + 0.4 * Math.sin(c.t * 3);
      return (
        <Cam u={c.u} t={c.t} z0={1.0} z1={1.1} ox={1190} oy={650}>
          <Bedroom t={c.t} dim={0.45} door={{opacity: a, glow: a * pulse, state: 'glow', behind: 'dark'}} clockGlow={0.8}>
            <You x={780} y={ROOM_Y} pose="stand" t={c.t} look={0.8} tilt={kf(c.t, [tD, tD + 1.6], [0, -6])} />
          </Bedroom>
        </Cam>
      );
    },
  },
  {
    id: 'doorApproach', from: 'You slowly approach it and turn the handle.',
    render: (c) => {
      const tOpen = c.cue('On the other side…') - 1.4;
      const x = kfe(c.t, [0.4, Math.max(2.4, tOpen - 1.2)], [780, 1070]);
      const walking = x < 1068;
      const open = kfe(c.t, [tOpen, tOpen + 1.2], [0, 0.55]);
      const knob = kfe(c.t, [tOpen - 0.8, tOpen - 0.2], [0, -50]);
      return (
        <Cam u={c.u} t={c.t} z0={1.06} z1={1.22} ox={1150} oy={650}>
          <Bedroom t={c.t} dim={0.4} door={{glow: 0.5 + open, state: 'glow', behind: 'warm', open, knob}}>
            <You x={x} y={ROOM_Y} pose={walking ? 'walk' : 'reach'} ph={walkPh(c.t)} t={c.t} />
            <ellipse cx={1190} cy={700} rx={170 * open * 2} ry={300 * open * 1.6} fill="#fff4d0" opacity={0.35 * open} />
          </Bedroom>
          <Flash a={kf(c.t, [c.dur - 0.5, c.dur], [0, 0.9])} color="#fff6dc" />
        </Cam>
      );
    },
  },
  {
    id: 'futureHouse', from: 'On the other side…',
    render: (c) => {
      const tOut = c.cue('You decide to step outside and see what’s changed.');
      const x1 = kfe(c.t, [0.2, 3.2], [360, 700]);
      const x2 = kfe(c.t, [tOut, Math.max(tOut + 3, c.dur - 1)], [700, 1480]);
      const x = c.t < tOut ? x1 : x2;
      const look = c.t < tOut ? Math.sin(c.t * 0.9) : 0.9;
      const moving = (c.t < 3.4) || (c.t > tOut && x < 1475);
      return (
        <Cam u={c.u} t={c.t} z0={1} z1={1.08} px0={30} px1={-60}>
          <Room theme="future" t={c.t}>
            <Door x={250} y={860} w={190} h={330} open={0.7} behind="dark" state="normal" />
            <Door x={1740} y={860} w={190} h={330} color="#2e8fa6" frameColor="#1d3a44" behind="dark" knob={c.t > tOut + 3 ? -40 : 0} />
            <You x={x} y={ROOM_Y} pose={moving ? 'walk' : 'stand'} ph={walkPh(c.t)} t={c.t} look={look} tilt={noise1(c.t, 2) * 3} />
          </Room>
          <Flash a={kf(c.t, [0, 0.5], [0.9, 0])} color="#fff6dc" />
        </Cam>
      );
    },
  },
  {
    id: 'forestNight', from: 'But the moment you open the front door…',
    render: (c) => {
      const tHowl = c.cue('You hear wolves howling somewhere in the distance.');
      const tMove = c.cue('Something moves between the trees.');
      const tLook = c.cue('You look around, trying to figure out where you are.');
      const flip = c.t > tLook && Math.sin((c.t - tLook) * 0.9) < -0.2;
      const blink = 1 - (Math.sin(c.t * 2.3) > 0.97 ? 1 : 0);
      return (
        <Cam u={c.u} t={c.t} z0={1} z1={1.07}>
          <ForestBG t={c.t}>
            <Door x={250} y={920} w={190} h={330} open={0.85} behind="warm" glow={0.8} />
            <ellipse cx={560} cy={940} rx={380} ry={50} fill="#ffcf80" opacity={0.12} />
            <Wolf x={1500} y={760} s={1.1} howl={clamp((c.t - tHowl) / 0.8) * (c.t > tHowl ? 1 : 0)} />
            {c.t > tMove && <Eyes x={1180} y={700} blink={blink} s={1.2} color="#ff5a3c" />}
            {c.t > tMove + 1.2 && <Eyes x={1320} y={740} blink={blink} s={0.9} color="#ffe14d" />}
            {c.t > tMove + 0.4 && <Shade x={kfe(c.t, [tMove, tMove + 3], [1700, 1400])} y={820} s={0.5} t={c.t} opacity={0.6 * clamp((c.t - tMove) / 0.8)} />}
            <You x={620} y={GY + 20} pose="scared" t={c.t} flip={flip} look={flip ? -0.5 : 0.8} mouth="o" />
          </ForestBG>
          <Flash a={kf(c.t, [0, 0.6], [0.8, 0])} color="#fff6dc" />
        </Cam>
      );
    },
  },
  {
    id: 'forestRun', from: 'You don’t wait to find out what it is.',
    render: (c) => {
      const x = kfe(c.t, [0.2, c.dur - 1.0], [1150, 420]);
      const running = x > 425;
      const scroll = -c.t * 380;
      const sx = kfe(c.t, [0.2, c.dur], [1950, 1250]);
      return (
        <Cam u={c.u} t={c.t} z0={1} z1={1.05} shake={4}>
          <ForestBG t={c.t} scroll={scroll}>
            <Door x={250} y={920} w={190} h={330} open={0.9} behind="warm" glow={0.9} />
            <Shade x={sx} y={GY} s={1.5} t={c.t} />
            <Eyes x={sx - 4} y={GY - 500} s={1.2} color="#ff4d3a" />
            <You x={x} y={GY + 20} flip pose={running ? 'run' : 'stand'} ph={runPh(c.t)} t={c.t} mouth="shout" />
          </ForestBG>
          <Flash a={kf(c.t, [c.dur - 1.0, c.dur - 0.1], [0, 1])} />
        </Cam>
      );
    },
  },
  {
    id: 'snowArrive', from: 'You’re not home.',
    render: (c) => {
      const w = 0.25 + 0.15 * Math.sin(c.t * 0.8);
      return (
        <Cam u={c.u} t={c.t} z0={1.0} z1={1.06} shake={7}>
          <SnowBG t={c.t} scroll={c.t * 60} whiteout={w} dark={0.1}>
            <Door x={560} y={920} w={190} h={330} behind="snow" open={0.2} />
            <You x={1000} y={GY + 20} pose="scared" t={c.t} look={0.6} mouth="o" tilt={noise1(c.t * 3, 1) * 3} rot={noise1(c.t * 2, 4) * 2} />
          </SnowBG>
          <Snow t={c.t} n={160} wind={-1.3} speed={1.2} seed="a1" />
          <Snow t={c.t} n={50} wind={-2.2} speed={1.5} size={1.7} seed="a2" depthMin={0.6} />
          <Flash a={kf(c.t, [0, 0.5], [1, 0])} />
          <Vignette strength={0.5} color="#0a1626" />
        </Cam>
      );
    },
  },
  {
    id: 'snowDog', from: 'Then you notice a dog standing in front of you.',
    render: (c) => {
      const tAway = c.cue('Then slowly starts walking away.');
      const tLook = c.cue('Almost as if it’s telling you to follow it.');
      const tTrust = c.cue('You decide to trust it.');
      const tFollow = c.cue('You follow the dog through the snow.');
      const dogX = c.t < tAway ? 1350 : kfe(c.t, [tAway, tLook], [1350, 1620]);
      const dogWalk = c.t >= tAway && c.t < tLook;
      const dogFacing = c.t < tAway || (c.t >= tLook && c.t < tTrust); // true = faces left (toward you)
      const youMoving = c.t >= tTrust;
      const youX = c.t < tTrust ? 760 : kfe(c.t, [tTrust, tTrust + 3], [760, 1000]);
      const scroll = c.t > tFollow ? (c.t - tFollow) * 170 : 0;
      return (
        <Cam u={c.u} t={c.t} z0={1} z1={1.06} shake={3}>
          <SnowBG t={c.t} scroll={scroll} whiteout={0.18}>
            <DogA x={dogX + (c.t > tFollow ? 70 : 0)} flip={dogFacing} pose={dogWalk || c.t > tFollow ? 'walk' : 'stand'} ph={walkPh(c.t) * 0.9} t={c.t} />
            <You x={youX} pose={youMoving ? 'walk' : 'scared'} ph={walkPh(c.t)} t={c.t} look={0.9} mouth={c.t < tAway ? 'o' : 'none'} />
          </SnowBG>
          <Snow t={c.t} n={150} wind={-1.1} speed={1.1} seed="b1" />
          <Snow t={c.t} n={40} wind={-2.0} speed={1.4} size={1.6} seed="b2" depthMin={0.6} />
          <Vignette strength={0.45} color="#0a1626" />
        </Cam>
      );
    },
  },
  {
    id: 'dogGone', from: 'But suddenly…',
    render: (c) => {
      const tGone = c.cue('It’s gone.');
      const a = 1 - kfe(c.t, [tGone - 0.3, tGone + 0.5], [0, 1]);
      const tAround = c.cue('You look around.');
      const flip = c.t > tAround && Math.sin((c.t - tAround) * 2.2) < 0;
      return (
        <Cam u={c.u} t={c.t} z0={1.04} z1={1.0} shake={5}>
          <SnowBG t={c.t} scroll={c.t * 40} whiteout={0.3 + 0.2 * clamp((c.t - tGone) / 2)}>
            <DogA x={1280} pose="stand" t={c.t} flip opacity={a} />
            <You x={900} pose="scared" t={c.t} flip={flip} look={flip ? -0.6 : 0.8} mouth={c.t > tGone ? 'o' : 'none'} />
          </SnowBG>
          <Snow t={c.t} n={170} wind={-1.4} speed={1.2} seed="c1" />
          <Snow t={c.t} n={60} wind={-2.3} speed={1.6} size={1.7} seed="c2" depthMin={0.6} />
          <Vignette strength={0.5} color="#0a1626" />
        </Cam>
      );
    },
  },
  {
    id: 'footprints', from: 'You try following its footprints, hoping they’ll lead you back.',
    render: (c) => {
      const tCover = c.cue('But the snow is covering everything.');
      const tFall = c.cue('You lose your balance and fall.');
      const tUp = c.cue('As you get back up…');
      const fade = clamp((c.t - tCover) / 3.5) * 0.95;
      const x = kfe(c.t, [0.2, tFall], [520, 1050]);
      const walking = c.t < tFall - 0.05;
      const rot = c.t < tFall ? 0 : c.t < tUp ? kfe(c.t, [tFall, tFall + 0.35], [0, 84]) : kfe(c.t, [tUp, tUp + 1.4], [84, 0]);
      const pose = c.t < tFall ? 'walk' : (c.t < tUp ? 'fall' : 'stand');
      return (
        <Cam u={c.u} t={c.t} z0={1.0} z1={1.08} shake={c.t > tFall && c.t < tFall + 0.5 ? 14 : 3}>
          <SnowBG t={c.t} scroll={0} whiteout={0.28}>
            <Prints from={560} to={1500} y={GY + 6} every={80} paw fade={fade} seed="p1" />
            <You x={x} pose={pose as any} ph={walkPh(c.t)} t={c.t} rot={rot} look={0.5} tilt={c.t < tFall ? 14 : 0} mouth={c.t >= tFall && c.t < tUp ? 'o' : 'none'} />
            {c.t >= tFall && c.t < tUp + 0.6 && <ellipse cx={x + 90} cy={GY + 8} rx={110} ry={16} fill="#fff" opacity={0.65 * win(c.t, tFall, tUp + 0.6, 0.2)} />}
          </SnowBG>
          <Snow t={c.t} n={170} wind={-1.4} speed={1.2} seed="d1" />
          <Snow t={c.t} n={60} wind={-2.2} speed={1.6} size={1.7} seed="d2" depthMin={0.6} />
          <Vignette strength={0.5} color="#0a1626" />
        </Cam>
      );
    },
  },
  {
    id: 'creatureSeen', from: 'You hear something.', nth: 0,
    render: (c) => {
      const tSee = c.cue('Something is standing in the snow.');
      const tFace = c.cue('You can’t make out its face.');
      const a = kfe(c.t, [tSee - 0.5, tSee + 1.2], [0, 0.85]);
      const z = kfe(c.t, [tFace - 0.3, tFace + 2.0], [1, 1.9]);
      return (
        <Cam u={c.u} t={c.t} z0={z} z1={z} ox={1520} oy={620} shake={2}>
          <SnowBG t={c.t} scroll={0} whiteout={0.3}>
            <Beast x={1540} s={0.34} pose="stand" crouch={55} t={c.t} flip opacity={a} />
            <You x={620} pose="scared" t={c.t} look={0.9} mouth="o" tilt={c.t > c.cue('A strange, deep scream coming from somewhere nearby.') ? -6 : 0} />
          </SnowBG>
          <Snow t={c.t} n={150} wind={-1.0} speed={1.1} seed="e1" opacity={0.8} />
          <Fog t={c.t} color="#dbe6f4" opacity={0.28} y={520} h={320} seed="cs" />
          <Vignette strength={0.5} color="#0a1626" />
        </Cam>
      );
    },
  },
  {
    id: 'creatureRise', from: 'Then it stands up.',
    render: (c) => {
      const tRun = c.cue('And starts running towards you.');
      const crouch = kfe(c.t, [0.1, 1.4], [55, 0]);
      const bx = c.t < tRun ? 1540 : kfe(c.t, [tRun, tRun + 3], [1540, 1100]);
      const bs = c.t < tRun ? 0.34 : kfe(c.t, [tRun, tRun + 3], [0.34, 0.62]);
      const pose = c.t < tRun ? (c.t > 1.4 ? 'scream' : 'stand') : 'run';
      const flipYou = c.t > tRun + 0.4;
      return (
        <Cam u={c.u} t={c.t} z0={1.1} z1={1.0} shake={c.t > 1.2 ? 6 : 2}>
          <SnowBG t={c.t} scroll={0} whiteout={0.3}>
            <Beast x={bx} s={bs} pose={pose as any} crouch={crouch} t={c.t} ph={runPh(c.t) * 0.7} flip />
            <You x={flipYou ? 560 : 600} pose={flipYou ? 'scared' : 'scared'} t={c.t} flip={flipYou} mouth="shout" />
          </SnowBG>
          <Snow t={c.t} n={150} wind={-1.0} speed={1.1} seed="f1" opacity={0.85} />
          <Vignette strength={0.55} color="#0a1626" />
        </Cam>
      );
    },
  },
  {
    id: 'chase1', from: 'You turn around and run as fast as you can.',
    render: (c) => {
      const tDoor = c.cue('Finally, you spot the door.');
      const spd = 700;
      const bx = kfe(c.t, [0, c.dur], [-60, 520]);
      const doorX = c.t > tDoor ? 2400 - (c.t - tDoor) * spd : 4000;
      const scroll = Math.min(c.t * spd, (tDoor + (2400 - 1500) / spd) * spd);
      const stopScroll = doorX <= 1500;
      const sc = stopScroll ? (tDoor + 900 / spd) * spd : c.t * spd;
      const dx = stopScroll ? 1500 : doorX;
      const youRun = !(stopScroll && c.t > tDoor + 1.4);
      const youX = youRun ? 900 : kfe(c.t, [tDoor + 1.4, tDoor + 2.4], [900, 1330]);
      return (
        <Cam u={c.u} t={c.t} z0={1} z1={1.04} shake={9}>
          <SnowBG t={c.t} scroll={sc} whiteout={0.25}>
            <Door x={dx} y={920} w={190} h={330} behind="snow" />
            <Beast x={bx} s={0.78} pose="run" t={c.t} ph={runPh(c.t) * 0.75} />
            <You x={youX} pose={youRun ? 'run' : 'reach'} ph={runPh(c.t)} t={c.t} mouth="shout" />
          </SnowBG>
          <Snow t={c.t} n={170} wind={-3.0} speed={1.4} seed="g1" />
          <Snow t={c.t} n={60} wind={-4.5} speed={1.8} size={1.8} seed="g2" depthMin={0.6} />
          <Vignette strength={0.55} color="#0a1626" />
        </Cam>
      );
    },
  },
  {
    id: 'frozenDoor', from: 'You reach for the handle.',
    render: (c) => {
      const tMoves = c.cue('The handle finally moves.');
      const tBlow = c.cue('You blow warm air onto the handle and rub it with your hands.');
      const tCome = c.cue('COME ON!');
      const open = kfe(c.t, [tMoves, tMoves + 0.9], [0, 0.55]);
      const shakeK = c.t > tMoves ? 0 : Math.sin(c.t * 40) * 14 * (c.t > 1.2 ? 1 : 0);
      const bx = kfe(c.t, [0, c.dur], [180, 760]);
      const puff = clamp((c.t - tBlow) / 1.6) * (c.t < tBlow + 3 ? 1 : 0);
      return (
        <Cam u={c.u} t={c.t} z0={1.0} z1={1.1} ox={1250} oy={700} shake={c.t > tCome - 0.2 && c.t < tCome + 1.2 ? 10 : 4}>
          <SnowBG t={c.t} scroll={0} whiteout={0.22}>
            <Beast x={bx} s={0.95} pose="reach" t={c.t} flip={false} ph={0} />
            <Door x={1300} y={GY + 10} w={250} h={430} state={c.t > tMoves ? 'normal' : 'frozen'} behind={open > 0.02 ? 'warm' : 'snow'} open={open} knob={shakeK} glow={open * 1.2} />
            <You x={1010} pose={c.t > tBlow - 0.4 && c.t < tBlow + 2 ? 'reach' : 'bang'} t={c.t} mouth={c.t > tCome - 0.2 && c.t < tCome + 1 ? 'shout' : 'o'} tilt={noise1(c.t * 6, 2) * 3} />
            {puff > 0 && [0, 1, 2, 3].map((i) => <circle key={i} cx={1200 + puff * 30 + i * 20} cy={GY - 210 - i * 14 - puff * 30} r={14 + i * 7} fill="#fff" opacity={0.55 * (1 - i * 0.2) * (1 - Math.abs(puff - 0.5))} />)}
          </SnowBG>
          <Snow t={c.t} n={150} wind={-2.2} speed={1.3} seed="h1" />
          <Vignette strength={0.55} color="#0a1626" />
          <Flash a={kf(c.t, [c.dur - 0.9, c.dur - 0.1], [0, 1])} color="#fff3d0" />
        </Cam>
      );
    },
  },
];
