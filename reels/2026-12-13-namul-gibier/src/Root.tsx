import React from 'react';
import {Composition} from 'remotion';
import {Reel, DURATION} from './Main';
import {FPS, H, W} from './Kit';

export const Root: React.FC = () => (
  <>
    <Composition id="Reel" component={Reel} durationInFrames={DURATION} fps={FPS} width={W} height={H} defaultProps={{bgm: true}} />
  </>
);
