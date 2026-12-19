import React from 'react';
import { Composition } from 'remotion';
import { Main, DUR } from './Main';
export const Root: React.FC = () => (
  <Composition id="Kata" component={Main} durationInFrames={DUR} fps={30} width={1080} height={1920} />
);
