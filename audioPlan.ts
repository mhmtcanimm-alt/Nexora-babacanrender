import {Anchor} from './timeline';

export type Cue = {file: string; at: Anchor; off?: number; to?: Anchor; toOff?: number; len?: number; vol: number; fi?: number; fo?: number; loop?: boolean};

const bed = (file: string, at: Anchor, to: Anchor | null, vol: number, fi = 1, fo = 1, off = 0, toOff = 0): Cue =>
  ({file, at, off, to: to ?? undefined, toOff, vol, fi, fo, loop: true});
const one = (file: string, at: Anchor, off = 0, vol = 0.7, len = 6): Cue => ({file, at, off, vol, len, fi: 0, fo: 0.05});

const START = 'You wake up one morning and notice something strange.';
const END = 'See you in the next one!';
const SNOWSTART = 'You’re not home.';
const JUMP = 'You throw the door open and jump inside.';
const BACK = 'You’re back in the snowstorm.';
const WAKE = 'You wake up in your bed.';
const STREET = 'You keep looking around whenever you walk outside.';

// Ses karışımı: vol 0..1. Müzik düşük tutulur, anlatım (1.0) her zaman öndedir.
export const AUDIO_PLAN: Cue[] = [
  // ---- müzik yatakları
  bed('music/music_dark.mp3', START, 'You rush back through the door.', 0.18, 3, 2),
  bed('music/music_tension.mp3', 'Then it stands up.', JUMP, 0.16, 1.5, 1),
  bed('music/music_dark.mp3', 'Suddenly, the sky turns completely red.', BACK, 0.2, 1.5, 1),
  bed('music/music_tension.mp3', BACK, 'You stand there.', 0.2, 1, 1.5),
  bed('music/music_sad.mp3', 'You stand there.', 'You see it.', 0.24, 2, 1.5),
  bed('music/music_hope.mp3', 'You see it.', 'Suddenly, the dog stops.', 0.22, 3, 1.5),
  bed('music/music_tension.mp3', 'Then you hear a terrifying scream.', 'You rush through the door.', 0.24, 0.5, 0.5),
  bed('music/music_sad.mp3', 'You look at the clock.', STREET, 0.2, 2, 2),
  bed('music/music_hope.mp3', 'Then one day…', END, 0.26, 2, 4),
  // ---- ortam
  bed('sfx/room_tone.mp3', START, 'On the other side…', 0.3, 1, 1),
  bed('sfx/crickets_night.mp3', 'But the moment you open the front door…', 'You rush back through the door.', 0.25, 1, 1),
  bed('sfx/blizzard.mp3', SNOWSTART, JUMP, 0.3, 1.5, 1),
  bed('sfx/void_drone.mp3', 'You find yourself inside another house.', 'You take a deep breath and open it.', 0.35, 1, 1.5),
  bed('sfx/room_tone.mp3', 'You find yourself inside another house.', 'You take a deep breath and open it.', 0.2, 1, 1),
  bed('sfx/birds_day.mp3', 'This time, you see something you never expected.', 'Suddenly, the sky turns completely red.', 0.22, 1, 1),
  bed('sfx/blizzard.mp3', BACK, 'You rush through the door.', 0.32, 1.5, 0.5),
  bed('sfx/room_tone.mp3', WAKE, 'A few days pass.', 0.3, 0.5, 1),
  bed('sfx/birds_day.mp3', STREET, 'I genuinely worked really hard on this video.', 0.3, 1.5, 2),
  bed('sfx/heartbeat_fast.mp3', 'You turn around and run as fast as you can.', 'The handle finally moves.', 0.45, 1, 1),
  bed('sfx/heartbeat_slow.mp3', 'You freeze.', 'You step through.', 0.45, 1, 1),
  bed('sfx/heartbeat_fast.mp3', 'Then you hear a terrifying scream.', 'You rush through the door.', 0.4, 1, 0.5),
  bed('sfx/breath_heavy.mp3', WAKE, 'You look at the clock.', 0.5, 0.2, 1),
  bed('sfx/clock_tick.mp3', 'You look at the clock.', 'You slowly look towards the place where the mysterious door was.', 0.5, 0.3, 0.5),
  // ---- adımlar
  bed('sfx/steps_indoor.mp3', 'You slowly approach it and turn the handle.', 'On the other side…', 0.35, 0.2, 0.3, 0.4, -1.8),
  bed('sfx/steps_snow_run.mp3', 'You don’t wait to find out what it is.', 'You rush back through the door.', 0.5, 0.2, 0.3),
  bed('sfx/steps_snow_walk.mp3', 'You decide to trust it.', 'But suddenly…', 0.35, 0.3, 0.5),
  bed('sfx/steps_snow_walk.mp3', 'You try following its footprints, hoping they’ll lead you back.', 'You lose your balance and fall.', 0.35, 0.3, 0.1),
  bed('sfx/steps_snow_run.mp3', 'You turn around and run as fast as you can.', 'Finally, you spot the door.', 0.5, 0.2, 0.3),
  bed('sfx/steps_heavy.mp3', 'You turn around and run as fast as you can.', 'You reach for the handle.', 0.5, 0.5, 0.5),
  bed('sfx/steps_snow_walk.mp3', 'You start following the sound.', 'You see it.', 0.35, 0.3, 0.5),
  bed('sfx/steps_snow_walk.mp3', 'The dog starts walking again.', 'Suddenly, the dog stops.', 0.35, 0.3, 0.2),
  bed('sfx/steps_snow_run.mp3', 'The dog starts running.', 'And finally…', 0.5, 0.2, 0.3),
  bed('sfx/steps_heavy.mp3', 'The ground begins shaking.', 'You grab the handle and open it.', 0.7, 0.5, 0.5),
  // ---- tek seferlik efektler
  one('sfx/door_creak.mp3', 'There’s a door in your house that you’ve never seen before.', 0.8, 0.6),
  one('sfx/magic_hum.mp3', 'There’s a door in your house that you’ve never seen before.', 0.8, 0.45),
  one('sfx/handle_turn.mp3', 'On the other side…', -2.2, 0.7),
  one('sfx/door_open.mp3', 'On the other side…', -1.4, 0.8),
  one('sfx/door_open.mp3', 'But the moment you open the front door…', 0, 0.7),
  one('sfx/wolf_howl.mp3', 'You hear wolves howling somewhere in the distance.', 0.2, 0.7),
  one('sfx/sting.mp3', 'Something moves between the trees.', 0.2, 0.55),
  one('sfx/paper_rustle.mp3', 'Something moves between the trees.', 0, 0.4),
  one('sfx/whoosh_long.mp3', 'You rush back through the door.', 1.2, 0.6),
  one('sfx/door_slam.mp3', 'But this time…', 0.2, 0.7),
  one('sfx/glitch.mp3', 'It’s gone.', 0, 0.35, 2),
  one('sfx/fall_snow.mp3', 'You lose your balance and fall.', 0.1, 0.8),
  one('sfx/creature_scream_far.mp3', 'A strange, deep scream coming from somewhere nearby.', 0, 0.7),
  one('sfx/riser.mp3', 'You can’t make out its face.', 0, 0.4),
  one('sfx/creature_scream.mp3', 'Then it stands up.', 1.2, 0.8),
  one('sfx/handle_rattle.mp3', 'You desperately try turning it.', 0, 0.6),
  one('sfx/handle_rattle.mp3', 'Your hands keep slipping.', 0, 0.5),
  one('sfx/handle_turn.mp3', 'The handle finally moves.', 0, 0.8),
  one('sfx/door_open.mp3', JUMP, 0, 0.7),
  one('sfx/door_slam.mp3', 'You find yourself inside another house.', 0.1, 0.6),
  one('sfx/impact_hit.mp3', 'It says 1971.', 0, 0.5),
  one('sfx/cluster_dark.mp3', 'Your heart drops.', 0, 0.5, 6),
  one('sfx/door_creak.mp3', 'You find another door.', 0, 0.6),
  one('sfx/door_open.mp3', 'You take a deep breath and open it.', 0.6, 0.7),
  one('sfx/impact_hit.mp3', 'The man is you.', 0, 0.5),
  one('sfx/sting.mp3', 'Suddenly, the sky turns completely red.', 0, 0.55),
  one('sfx/red_sky.mp3', 'Suddenly, the sky turns completely red.', 0.2, 0.6, 8),
  one('sfx/ghost_whisper.mp3', 'You’re disappearing too.', 0, 0.4),
  one('sfx/whoosh.mp3', 'You panic and rush towards the door.', 0, 0.4),
  one('sfx/handle_turn.mp3', 'You turn the handle.', 0, 0.7),
  one('sfx/door_open.mp3', 'You step through.', 0, 0.7),
  one('sfx/whoosh_long.mp3', 'You step through.', 0.6, 0.5),
  one('sfx/impact_hit.mp3', 'LIVES LEFT: 0', 0, 0.7),
  one('sfx/handle_rattle.mp3', 'You grab the handle and turn it repeatedly.', 0, 0.7),
  one('sfx/door_bang.mp3', 'You start banging on the door.', 0, 0.8),
  one('sfx/door_bang.mp3', 'You hit it one last time.', 0, 0.8),
  one('sfx/cardboard_flap.mp3', 'The entire door turns into cardboard and gets blown away by the wind.', 0.3, 0.8),
  one('sfx/dog_bark.mp3', 'A dog barking.', 0, 0.7),
  one('sfx/dog_bark_short.mp3', 'You pet it.', 0.3, 0.5),
  one('sfx/chime_hope.mp3', 'You feel safe.', 0, 0.5),
  one('sfx/dog_whine.mp3', 'Suddenly, the dog stops.', 0.5, 0.4),
  one('sfx/creature_scream.mp3', 'Then you hear a terrifying scream.', 0, 0.9),
  one('sfx/earth_rumble.mp3', 'The ground begins shaking.', 0, 0.6),
  one('sfx/creature_growl.mp3', 'It looks enormous now.', 0, 0.6),
  one('sfx/snowball_throw.mp3', ['Then…', 1], 1.0, 0.8),
  one('sfx/snowball_impact.mp3', 'It nearly hits you.', 0.3, 0.8),
  one('sfx/door_open.mp3', 'You grab the handle and open it.', 0, 0.7),
  one('sfx/snowball_throw.mp3', 'Another enormous snowball flies towards the dog.', -0.2, 0.8),
  one('sfx/snowball_impact.mp3', 'You turn around and pull the dog away just in time.', 1.2, 0.8),
  one('sfx/creature_growl.mp3', 'But then…', 0, 0.7),
  one('sfx/impact_hit.mp3', 'But the creature reaches out and throws the dog away from the entrance.', 0, 0.8),
  one('sfx/dog_whine.mp3', 'But the creature reaches out and throws the dog away from the entrance.', 0.5, 0.5),
  one('sfx/whoosh_long.mp3', 'You rush through the door.', 0, 0.5),
  one('sfx/door_slam.mp3', WAKE, 0, 0.5),
  one('sfx/chime_hope.mp3', 'It’s the same dog.', 0, 0.6),
  one('sfx/dog_bark_short.mp3', 'And starts running towards you.', 0.3, 0.6),
  one('sfx/dog_bark_short.mp3', 'You kneel down and hug it tightly.', 0.2, 0.5),
  one('sfx/chime_hope.mp3', 'And you never let go.', 0, 0.6),
  one('sfx/click_ui.mp3', 'If you enjoyed it, please leave a like and subscribe to Nexora.', 1.3, 0.7),
];
