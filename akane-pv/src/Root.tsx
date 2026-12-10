import React from 'react';
import {Composition, Still} from 'remotion';
import {FPS, MAIN_DURATION, VERT_DURATION} from './config';
import {MainVideo, VerticalVideo} from './Main';
import {Thumb} from './Thumb';

export const Root: React.FC = () => (
  <>
    <Composition id="Main" component={MainVideo} durationInFrames={MAIN_DURATION} fps={FPS} width={1920} height={1080} defaultProps={{bgm: true}} />
    <Composition id="Vertical" component={VerticalVideo} durationInFrames={VERT_DURATION} fps={FPS} width={1080} height={1920} defaultProps={{bgm: true}} />
    <Still id="Thumb" component={Thumb} width={1920} height={1080} />
  </>
);
