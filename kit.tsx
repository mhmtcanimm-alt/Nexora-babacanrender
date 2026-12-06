import React from 'react';
import {Person, PersonProps, YOU, OLDER, KID} from './art/Person';
import {Dog, DogProps} from './art/Dog';
import {Creature, CreatureProps} from './art/Creature';
import {Ctx} from './lib';

export type SceneDef = {id: string; from: string; nth?: number; cut?: boolean; render: (c: Ctx) => React.ReactElement};

export const GY = 930; // zemin (kar / orman)
type OY<T> = Omit<T, 'y'> & {y?: number};
export const You: React.FC<OY<PersonProps>> = ({y = GY, ...p}) => <Person s={1.45} {...YOU} {...p} y={y} />;
export const Older: React.FC<OY<PersonProps>> = ({y = GY, ...p}) => <Person s={1.5} {...OLDER} {...p} y={y} />;
export const Kid: React.FC<OY<PersonProps>> = ({y = GY, ...p}) => <Person s={0.95} {...KID} {...p} y={y} />;
export const DogA: React.FC<OY<DogProps>> = ({y = GY, ...p}) => <Dog s={1.25} {...p} y={y} />;
export const Beast: React.FC<OY<CreatureProps>> = ({y = GY + 10, ...p}) => <Creature {...p} y={y} />;
export const walkPh = (t: number) => t * 7.4;
export const runPh = (t: number) => t * 14;
