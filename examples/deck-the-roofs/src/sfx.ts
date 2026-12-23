// Plays the sounds, but not too many at once.
// Lights land about eleven times a second. Without limits that is just noise.
import Phaser from "phaser";

type SoundRules = {
  volume: number; // 0 is silent, 1 is full
  gap: number; // the shortest time between two plays, in seconds
  copies: number; // how many can be heard at the same time
  pitchChange: number; // 0.08 means up to 8% higher or lower, so repeats sound different
};

const sounds = {
  christmas_cannon: { volume: 0.3, gap: 0.15, copies: 4, pitchChange: 0.08 },
  decorate_stage_1: { volume: 0.55, gap: 0.12, copies: 3, pitchChange: 0 },
  decorate_stage_2: { volume: 0.6, gap: 0.12, copies: 3, pitchChange: 0 },
  decorate_stage_3: { volume: 0.65, gap: 0.12, copies: 3, pitchChange: 0 },
  fully_decorated: { volume: 0.8, gap: 0.2, copies: 3, pitchChange: 0 },
  boss_damage_light: { volume: 0.9, gap: 0, copies: 1, pitchChange: 0 },
} satisfies Record<string, SoundRules>;

export type SoundName = keyof typeof sounds;

// Every sound is made quieter by this much.
const masterVolume = 0.7;

// When each sound was last played, in seconds.
const lastPlayed = new Map<SoundName, number>();

export function loadSounds(scene: Phaser.Scene) {
  for (const name of Object.keys(sounds)) {
    scene.load.audio(name, `assets/sounds/${name}.mp3`);
  }
}

export function playSound(scene: Phaser.Scene, name: SoundName) {
  const rules = sounds[name];
  const now = performance.now() / 1000;

  const tooSoon = now - (lastPlayed.get(name) ?? -100) < rules.gap;
  const playingNow = scene.sound.getAll(name).filter((sound) => sound.isPlaying).length;
  if (tooSoon || playingNow >= rules.copies) return;

  lastPlayed.set(name, now);
  scene.sound.play(name, {
    volume: rules.volume * masterVolume,
    rate: Phaser.Math.FloatBetween(1 - rules.pitchChange, 1 + rules.pitchChange),
  });
}
