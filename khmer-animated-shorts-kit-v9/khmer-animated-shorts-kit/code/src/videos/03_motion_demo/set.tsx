import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import type {Stage} from './stage';
import {shotAt} from './stage';
import {KhmerVillage} from '../../engine/kits/khmer/village';
import {Moto} from '../../engine/kits/khmer/vehicles';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: '03_motion_demo/voice.mp3', bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({f, tod}) => {
  const riding = shotAt(f).name === 'ride', travel = riding ? (f / 30) * 6 : 0;
  return (
    <>
      <KhmerVillage f={f} tod={tod} travel={travel} sky="day" hero={!riding} />
      {riding && <Moto pos={[0, 0, 5.4]} travel={travel} />}
    </>
  );
};
export const SetAfter: React.FC<P> = () => null;
