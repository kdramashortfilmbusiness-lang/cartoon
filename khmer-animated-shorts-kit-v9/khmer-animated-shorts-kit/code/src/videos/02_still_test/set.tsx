// Khmer village still-test set wrapper (no grocery or downtown imports).
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import type {Stage} from './stage';
import {KhmerVillage} from '../../engine/kits/khmer/village';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({f, tod}) => <KhmerVillage f={f} tod={tod} />;
export const SetAfter: React.FC<P> = () => null;
