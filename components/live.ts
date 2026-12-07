// Per-frame values shared between the DOM theme loop and the WebGL scene.
// Kept outside React state so nothing re-renders 60 times a second.
import { look, type Look } from "./palette";

export const live: {
  vis: number;
  look: Look;
  pointer: { x: number; y: number };
  ptr: { x: number; y: number };
} = {
  vis: 2 / 3,
  look: look(2 / 3),
  pointer: { x: 0, y: 0 },
  ptr: { x: 0, y: 0 },
};
