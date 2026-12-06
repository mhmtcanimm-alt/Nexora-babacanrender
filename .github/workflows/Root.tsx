import React from 'react';
import {Composition} from 'remotion';
import {Main as Main2D} from './Video';
import {MainPov} from './VideoPov';
import {TL, TOTAL_FRAMES} from './timeline';
import {W, H} from './lib';
import {PovTest, POV_TEST_FRAMES, CreatureTest, CREATURE_TEST_FRAMES} from './pov/PovTest';

export const Root: React.FC = () => (
  <>
    <Composition id="Main" component={MainPov} durationInFrames={TOTAL_FRAMES} fps={TL.fps} width={W} height={H} />
    <Composition id="Main2D" component={Main2D} durationInFrames={TOTAL_FRAMES} fps={TL.fps} width={W} height={H} />
    <Composition id="PovTest" component={PovTest} durationInFrames={POV_TEST_FRAMES} fps={TL.fps} width={W} height={H} />
    <Composition id="CreatureTest" component={CreatureTest} durationInFrames={CREATURE_TEST_FRAMES} fps={TL.fps} width={W} height={H} />
  </>
);
