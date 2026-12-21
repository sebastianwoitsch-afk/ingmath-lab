/** Globale MathLive-Konfiguration: offline (Fonts kommen per CSS), keine Sounds. */
import { MathfieldElement } from 'mathlive';

let done = false;
export function setupMathLive(): void {
  if (done) return;
  done = true;
  MathfieldElement.fontsDirectory = null; // Fonts sind über mathlive/fonts.css gebündelt
  MathfieldElement.soundsDirectory = null;
  MathfieldElement.keypressSound = null;
  MathfieldElement.plonkSound = null;
}
