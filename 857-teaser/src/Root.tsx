import React from 'react';
import {Composition} from 'remotion';
import edl from './edl.json';
import {Teaser} from './Main';

export const Root: React.FC = () => (
  <Composition id="Teaser" component={Teaser} durationInFrames={edl.total} fps={30} width={1080} height={1920} defaultProps={{bgm: true}} />
);
