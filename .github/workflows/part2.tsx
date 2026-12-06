import React from 'react';
import {SceneDef, You, Older, Kid, GY, walkPh, runPh} from '../kit';
import {Door} from '../art/Door';
import {Bench, Calendar} from '../art/Props';
import {Room, ParkBG, VoidBG} from '../worlds';
import {Cam, Vignette, Flash} from '../fx';
import {kf, kfe, clamp, noise1, win} from '../lib';

const RY = 985;
const Emp: React.FC<{c: Parameters<SceneDef['render']>[0]; z0?: number; z1?: number; ox?: number; oy?: number; cal?: number; children?: React.ReactNode}> = ({c, z0 = 1, z1 = 1.06, ox = 960, oy = 540, cal = 1, children}) => (
  <Cam u={c.u} t={c.t} z0={z0} z1={z1} ox={ox} oy={oy}>
    <Room theme="empty" t={c.t}>
      <Door x={240} y={860} w={190} h={330} state="weird" behind="dark" />
      {cal > 0 && <Calendar x={620} y={380} glow={cal} />}
      {children}
    </Room>
    <rect width={1920} height={1080} fill="#000" opacity={0.3} />
    <Vignette strength={0.7} />
  </Cam>
);

export const part2: SceneDef[] = [
  { id: 'houseEmpty', from: 'You find yourself inside another house.', render: (c) => {
    const tCal = c.cue('Just an old calendar on the wall.');
    const z = kfe(c.t, [c.cue('It says 1971.') - 0.2, c.cue('It says 1971.') + 1.6], [1, 1.5]);
    return (<>
      <Emp c={c} z0={z} z1={z} ox={620} oy={400} cal={kf(c.t, [tCal - 0.3, tCal + 0.6], [0, 1])}>
        <You x={kfe(c.t, [0, 6], [420, 900])} y={RY} pose={c.t < 6 ? 'walk' : 'slump'} ph={walkPh(c.t) * 0.7} t={c.t} look={0.4} />
      </Emp>
      <Flash a={kf(c.t, [0, 0.5], [1, 0])} />
    </>);
  } },
  { id: 'voidWindow', from: 'You slowly walk towards the window.', render: (c) => {
    const tV = c.cue('There’s nothing out there.');
    const x = kfe(c.t, [0.2, 3.2], [700, 1120]);
    return (
      <Emp c={c} z0={1} z1={2.0} ox={1325} oy={400} cal={0}>
        <You x={x} y={RY} pose={x < 1115 ? 'walk' : 'scared'} ph={walkPh(c.t)} t={c.t} look={1} mouth={c.t > tV ? 'o' : 'none'} />
        {c.t > tV && <rect x={1168} y={178} width={314} height={384} fill="#000" opacity={kf(c.t, [tV, tV + 1.5], [0, 1])} />}
      </Emp>
    );
  } },
  { id: 'findDoor', from: 'You step away from the window and look around.', render: (c) => {
    const tD = c.cue('You find another door.');
    const tGo = c.cue('But staying here isn’t an option.');
    const x = c.t < tGo ? kfe(c.t, [0, 2], [1050, 800]) : kfe(c.t, [tGo, tGo + 2.2], [800, 1480]);
    return (
      <Emp c={c} cal={0} z0={1} z1={1.1} ox={1500} oy={600}>
        <Door x={1700} y={860} w={190} h={330} glow={clamp((c.t - tD) / 1) * 0.8} opacity={clamp((c.t - tD) / 0.8)} behind="dark" />
        <You x={x} y={RY} flip={c.t < tD && c.t > 1} pose={c.t >= tGo && x < 1475 ? 'walk' : 'stand'} ph={walkPh(c.t)} t={c.t} look={0.6} />
      </Emp>
    );
  } },
  { id: 'parkReveal', from: 'You take a deep breath and open it.', render: (c) => {
    const tP = c.cue('This time, you see something you never expected.');
    const open = kfe(c.t, [0.4, 1.8], [0, 1]);
    const door = c.t < tP + 0.4;
    return (
      <Cam u={c.u} t={c.t} z0={1} z1={door ? 1.3 : 1.04}>
        {door ? (
          <Room theme="empty" t={c.t}><Door x={960} y={880} w={300} h={520} open={open} behind="park" glow={open} /><You x={620} y={RY} pose="reach" t={c.t} /></Room>
        ) : (
          <ParkBG t={c.t}>
            <Bench x={1380} y={900} /><Older x={1400} y={900 + 46 * 1.5 - 20} pose="sit" t={c.t} /><Kid x={1300} y={900 + 24} pose="sit" t={c.t} />
            <You x={kfe(c.t, [tP + 0.4, c.dur], [300, 600])} y={GY + 30} pose="walk" ph={walkPh(c.t)} t={c.t} mouth="o" />
          </ParkBG>
        )}
        <Flash a={kf(c.t, [tP + 0.2, tP + 0.5, tP + 1.2], [0, 1, 0])} color="#fff8e0" />
      </Cam>
    );
  } },
  { id: 'parkWalk', from: 'You walk closer.', render: (c) => (
    <Cam u={c.u} t={c.t} z0={1} z1={1.25} ox={1300} oy={700}>
      <ParkBG t={c.t}>
        <Bench x={1380} y={900} /><Older x={1400} y={946 + 29} pose="sit" t={c.t} /><Kid x={1300} y={924} pose="sit" t={c.t} />
        <You x={kfe(c.t, [0, c.dur], [600, 980])} y={GY + 30} pose="walk" ph={walkPh(c.t)} t={c.t} />
      </ParkBG>
    </Cam>
  ) },
  { id: 'parkOlder', from: 'The man is you.', render: (c) => (
    <Cam u={c.u} t={c.t} z0={1.1} z1={1.5} ox={1350} oy={650}>
      <ParkBG t={c.t}>
        <Bench x={1380} y={900} />
        <Older x={1400} y={975} pose="sit" t={c.t} look={-0.3} mouth="smile" />
        <Kid x={1290} y={924} pose="sit" t={c.t} mouth="smile" look={0.2} />
        <You x={920} y={GY + 30} pose="scared" t={c.t} look={0.9} mouth="o" />
      </ParkBG>
    </Cam>
  ) },
  { id: 'parkTry', from: 'You try talking to them.', render: (c) => {
    const tT = c.cue('You try touching your older self.');
    const reach = c.t > tT;
    return (
      <Cam u={c.u} t={c.t} z0={1.15} z1={1.3} ox={1200} oy={700}>
        <ParkBG t={c.t}>
          <Bench x={1380} y={900} />
          <Older x={1400} y={975} pose="sit" t={c.t} look={-0.4} mouth="smile" />
          <Kid x={1290} y={924} pose="sit" t={c.t} mouth="smile" look={0.2} />
          <You x={kfe(c.t, [tT, tT + 1.5], [900, 1030])} y={GY + 30} pose={reach ? 'reach' : 'wave'} t={c.t} mouth="o" look={0.9} />
          {reach && <circle cx={1210} cy={760} r={kf(c.t, [tT + 1.4, tT + 2.4], [10, 70])} fill="none" stroke="#fff" strokeWidth={4} opacity={win(c.t, tT + 1.4, tT + 2.6, 0.2)} />}
        </ParkBG>
      </Cam>
    );
  } },
  { id: 'redSky', from: 'Suddenly, the sky turns completely red.', render: (c) => {
    const red = kfe(c.t, [0.2, 2.5], [0, 1]);
    const tG = c.cue('And both of them are gone.');
    const tD = c.cue('You’re disappearing too.');
    const a = 1 - kfe(c.t, [tG, tG + 0.8], [0, 1]);
    return (
      <Cam u={c.u} t={c.t} z0={1} z1={1.08} shake={c.t > 0.3 ? 4 : 0}>
        <ParkBG t={c.t} red={red}>
          <Bench x={1380} y={900} />
          <Older x={1400} y={975} pose="sit" t={c.t} opacity={a} />
          <Kid x={1290} y={924} pose="sit" t={c.t} opacity={a} />
          <You x={980} y={GY + 30} pose="scared" t={c.t} flip={c.t > c.cue('You look back at the bench.') - 0.5 && c.t < tG} mouth="o" opacity={1 - kfe(c.t, [tD, tD + 2.5], [0, 0.6])} />
        </ParkBG>
        <Vignette strength={0.5} color="#2a0000" />
      </Cam>
    );
  } },
  { id: 'livesOne', from: 'You panic and rush towards the door.', render: (c) => {
    const tW = c.cue('You notice something written above it.');
    const tTurn = c.cue('You turn the handle.');
    const tStep = c.cue('You step through.');
    const x = c.t < tW + 0.5 ? kfe(c.t, [0.2, tW + 0.5], [300, 1330]) : 1330;
    const run = c.t < tW + 0.4;
    return (
      <Cam u={c.u} t={c.t} z0={1} z1={1.15} ox={1600} oy={650} shake={run ? 6 : 1}>
        <ParkBG t={c.t} red={1}>
          <Door x={1650} y={940} w={220} h={380} state="weird" behind="dark" sign={c.t > tW ? 'LIVES LEFT: 1' : undefined} signColor="#ff4a3a" knob={c.t > tTurn ? -45 : 0} open={kf(c.t, [tStep - 0.2, tStep + 0.8], [0, 0.6])} />
          <You x={x} y={GY + 30} pose={run ? 'run' : 'reach'} ph={runPh(c.t)} t={c.t} opacity={0.75} mouth={run ? 'shout' : 'o'} />
        </ParkBG>
        <Vignette strength={0.5} color="#2a0000" />
        <Flash a={kf(c.t, [c.dur - 0.7, c.dur - 0.05], [0, 1])} />
      </Cam>
    );
  } },
];
