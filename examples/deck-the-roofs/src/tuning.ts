// Every number you might want to change is in this file.
// Change one, save, and watch what happens to the game.
//
// "Pixels" are the dots on the screen. The window is 800 pixels wide.

// How hard everything is pulled down, in pixels per second, every second.
export const gravity = 1100;

// How fast the elf runs, in pixels per second.
export const elfRunSpeed = 240;

// How fast the elf leaves the ground when it jumps, in pixels per second.
export const elfJumpSpeed = 520;

// How fast a light flies, in pixels per second.
export const lightSpeed = 1100;

// How long the elf waits before it can throw the next light, in seconds.
export const secondsBetweenLights = 0.09;

// Points for each light that lands on a house.
export const pointsPerHit = 10;

// Extra points the first time a house is finished.
export const pointsPerHouse = 500;

// How many lights each house needs: first house, second house, third house.
// If you add a house in level.ts and give it no number here, it needs 32.
export const hitsToDecorate = [16, 24, 32];

// How fast the grump walks, in pixels per second.
export const grumpWalkSpeed = 90;

// How much of a house the grump undoes each second. 1 is the whole house,
// so 0.05 means a full house takes him 20 seconds.
export const grumpUndoPerSecond = 0.05;

// How long the grump stays away after a light hits him, in seconds.
export const grumpSecondsAway = 4;
