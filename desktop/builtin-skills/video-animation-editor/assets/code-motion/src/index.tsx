import React from 'react';
import {Composition, registerRoot} from 'remotion';
import config from '../scene.json';
import {MotionScene} from './scene';

const Root: React.FC = () => (
  <Composition
    id="MotionScene"
    component={MotionScene}
    durationInFrames={config.durationInFrames}
    fps={config.fps}
    width={config.width}
    height={config.height}
  />
);

registerRoot(Root);
