export const MEDIA = {
  heroLoop:
    "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261204_052837_d9e45929-36e7-4080-b7ae-1d6e0b3612fc.mp4",
  heroPoster:
    "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261204_052643_7d69d62b-d00e-4d3d-b505-11c8a6880ff8.png&w=1920&q=85",
  dive:
    "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261204_052900_326755b7-0208-470f-a280-cf6feb400b92.mp4",
  returnVid:
    "https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/84e0f229-61cf-4457-a722-5f6e53f55f9d.mp4",
  crtStill:
    "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261204_052834_0c2266d6-ecd0-4214-9c0f-962ee0a75f91.png&w=1920&q=85",
  posterSheet:
    "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261204_052646_70e44779-a76d-4d71-8b3b-22a0ff0cc17d.png&w=2048&q=85",
  pcGlb:
    "https://cdn.jsdelivr.net/gh/MahumSamar/crt-dive-studio-model@v1/pc.glb",
} as const;

export const GRAIN_SVG =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>`,
  );

export const POSTER_CROPS = {
  bitForest: { pos: "3.40% 3.51%" },
  ramRiders: { pos: "96.69% 3.51%" },
  signalLost: { pos: "3.40% 94.03%" },
  nullIsland: { pos: "96.69% 94.03%" },
} as const;
