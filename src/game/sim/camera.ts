// The free camera follows input more tightly than the menu and story dolly.
export function cameraBlend(seconds: number, reducedMotion: boolean, cinematic: boolean) {
  return reducedMotion ? 1 : -Math.expm1(-(cinematic ? 4.5 : 10) * seconds);
}
