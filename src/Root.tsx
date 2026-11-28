import React from "react";
import { Composition } from "remotion";
import { SelfTest } from "./selftest/SelfTest";
import { SteyrAugVideo } from "./videos/steyr-aug/Video";
import SA_CH from "./videos/steyr-aug/chapters.json";

const D = (SA_CH as unknown as { duration: number }).duration;

export const Root: React.FC = () => (
  <>
    <Composition id="SelfTest" component={SelfTest} width={1920} height={1080} fps={30} durationInFrames={120} />
    <Composition
      id="SteyrAug"
      component={SteyrAugVideo}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={Math.ceil(D * 30)}
    />
  </>
);