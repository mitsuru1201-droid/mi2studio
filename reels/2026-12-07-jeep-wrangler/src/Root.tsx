import React from 'react';
import {Composition} from 'remotion';
import {JeepReel, W, H, FPS, DURATION} from './JeepReel';

export const Root: React.FC = () => (
  <Composition id="JeepReel" component={JeepReel} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
);
