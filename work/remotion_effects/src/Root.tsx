import React from 'react';
import {Composition} from 'remotion';
import {CaptionEffects, ComicTemplateSheet, FlowerTemplateSheet, defaultCaptionEffectsProps} from './CaptionEffects';

export const Root: React.FC = () => {
  return (
    <>
      <Composition
        id="CaptionEffects"
        component={CaptionEffects}
        durationInFrames={3000}
        fps={25}
        width={1080}
        height={1920}
        defaultProps={defaultCaptionEffectsProps}
        calculateMetadata={({props}) => ({
          durationInFrames: Math.max(1, Number(props.durationInFrames ?? 3000)),
        })}
      />
      <Composition
        id="FlowerTemplateSheet"
        component={FlowerTemplateSheet}
        durationInFrames={1}
        fps={25}
        width={2400}
        height={3000}
        defaultProps={{text: '糖化一会儿高'}}
      />
      <Composition
        id="ComicTemplateSheet"
        component={ComicTemplateSheet}
        durationInFrames={1}
        fps={25}
        width={2400}
        height={1600}
        defaultProps={{text: ''}}
      />
    </>
  );
};
