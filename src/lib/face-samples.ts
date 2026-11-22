import portrait01 from "@/assets/face-samples/portrait-01.jpg.asset.json";
import portrait02 from "@/assets/face-samples/portrait-02.jpg.asset.json";
import portrait03 from "@/assets/face-samples/portrait-03.jpg.asset.json";
import portrait04 from "@/assets/face-samples/portrait-04.jpg.asset.json";
import portrait05 from "@/assets/face-samples/portrait-05.jpg.asset.json";
import portrait06 from "@/assets/face-samples/portrait-06.jpg.asset.json";
import portrait07 from "@/assets/face-samples/portrait-07.jpg.asset.json";
import portrait08 from "@/assets/face-samples/portrait-08.jpg.asset.json";
import portrait09 from "@/assets/face-samples/portrait-09.jpg.asset.json";
import portrait10 from "@/assets/face-samples/portrait-10.jpg.asset.json";

export type FaceSample = { id: string; name: string; url: string };

export const FACE_SAMPLES: FaceSample[] = [
  { id: "portrait-01", name: "Portrait 01", url: portrait01.url },
  { id: "portrait-02", name: "Portrait 02", url: portrait02.url },
  { id: "portrait-03", name: "Portrait 03", url: portrait03.url },
  { id: "portrait-04", name: "Portrait 04", url: portrait04.url },
  { id: "portrait-05", name: "Portrait 05", url: portrait05.url },
  { id: "portrait-06", name: "Portrait 06", url: portrait06.url },
  { id: "portrait-07", name: "Portrait 07", url: portrait07.url },
  { id: "portrait-08", name: "Portrait 08", url: portrait08.url },
  { id: "portrait-09", name: "Portrait 09", url: portrait09.url },
  { id: "portrait-10", name: "Portrait 10", url: portrait10.url },
];

import denseCrowd from "@/assets/face-scenes/dense-crowd.jpg.asset.json";
import airportTerminal from "@/assets/face-scenes/airport-terminal.jpg.asset.json";

export const FACE_SCENES: FaceSample[] = [
  { id: "scene-dense-crowd", name: "Dense Crowd", url: denseCrowd.url },
  { id: "scene-airport-terminal", name: "Airport Terminal (Occlusions & Angles)", url: airportTerminal.url },
];

import verSelfie from "@/assets/face-verification/ver-selfie.jpg.asset.json";
import verPassport from "@/assets/face-verification/ver-passport.jpg.asset.json";
import verGlassesRef from "@/assets/face-verification/ver-glasses-ref.jpg.asset.json";
import verGlassesMask from "@/assets/face-verification/ver-glasses-mask.jpg.asset.json";
import verCapRef from "@/assets/face-verification/ver-cap-ref.jpg.asset.json";
import verCapSunglasses from "@/assets/face-verification/ver-cap-sunglasses.jpg.asset.json";

export type FaceVerificationScenario = { id: string; name: string; reference: FaceSample; probe: FaceSample };

export const FACE_VERIFICATION_SCENARIOS: FaceVerificationScenario[] = [
  {
    id: "scenario-selfie-passport",
    name: "Selfie vs. Passport",
    reference: { id: "ver-selfie", name: "Selfie", url: verSelfie.url },
    probe: { id: "ver-passport", name: "Passport", url: verPassport.url },
  },
  {
    id: "scenario-glasses-mask",
    name: "Glasses & Mask",
    reference: { id: "ver-glasses-ref", name: "Reference portrait", url: verGlassesRef.url },
    probe: { id: "ver-glasses-mask", name: "Glasses & mask", url: verGlassesMask.url },
  },
  {
    id: "scenario-cap-sunglasses",
    name: "Cap & Sunglasses",
    reference: { id: "ver-cap-ref", name: "Reference portrait", url: verCapRef.url },
    probe: { id: "ver-cap-sunglasses", name: "Cap & sunglasses", url: verCapSunglasses.url },
  },
];
