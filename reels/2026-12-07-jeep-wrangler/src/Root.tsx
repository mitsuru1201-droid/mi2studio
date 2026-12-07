import React from 'react';
import {Composition} from 'remotion';
import {JeepReel, W, H, FPS, DURATION} from './JeepReel';
import {JeepWaviboy, DURATION_WB} from './WaviboyCut';

export const Root: React.FC = () => (
  <>
    <Composition id="JeepReel" component={JeepReel} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
    <Composition id="JeepWaviboy" component={JeepWaviboy} durationInFrames={DURATION_WB} fps={FPS} width={W} height={H} />
  </>
);
