import React from 'react';
import {Composition} from 'remotion';
import {ShopReel, W, H, FPS, DURATION} from './ShopReel';

export const Root: React.FC = () => (
  <Composition id="ShopReel" component={ShopReel} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
);
