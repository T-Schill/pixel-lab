// Plays the sounds. The elf throws about ten lights a second, so a sound
// that has only just played is skipped.
import Phaser from "phaser";

// How loud each sound is. 0 is silent, 1 is full.
const volumes = {
  christmas_cannon: 0.3,
  decorate_stage_1: 0.55,
  decorate_stage_2: 0.6,
  decorate_stage_3: 0.65,
  fully_decorated: 0.8,
  boss_damage_light: 0.9,
};

export type SoundName = keyof typeof volumes;

// Every sound is made quieter by this much.
const masterVolume = 0.7;

// The shortest time between two plays of the same sound, in seconds.
const shortestGap = 0.12;

// When each sound was last played, in seconds.
const lastPlayed = new Map<SoundName, number>();

export function loadSounds(scene: Phaser.Scene) {
  for (const name of Object.keys(volumes)) {
    scene.load.audio(name, `assets/sounds/${name}.mp3`);
  }
}

// A pitchChange of 0.08 means up to 8% higher or lower, so repeats sound different.
export function playSound(scene: Phaser.Scene, name: SoundName, pitchChange = 0) {
  const now = performance.now() / 1000;
  if (now - (lastPlayed.get(name) ?? -100) < shortestGap) return;

  lastPlayed.set(name, now);
  scene.sound.play(name, {
    volume: volumes[name] * masterVolume,
    rate: Phaser.Math.FloatBetween(1 - pitchChange, 1 + pitchChange),
  });
}
