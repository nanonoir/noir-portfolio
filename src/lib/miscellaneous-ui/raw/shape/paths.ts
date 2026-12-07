/** Original cubic contours. Each family keeps identical command topology. */
// Static first-pass Button contour: soft corners and low-amplitude edge waves.
// A stays untouched; B/C are bounded, individually authored edge variations.
const compactContour = "M 9 3.5 C 19 3 26 3.4 35 3.2 C 46 3 55 3.5 65 3.2 C 76 2.9 83 3 90 3.6 C 95 4 98 6.5 98 11 C 98.2 19 97.4 25 97.7 32 C 97.8 37 97.4 40 97 43 C 96.6 47 93.8 48.5 89 48.5 C 79 48.4 72 48.9 62 48.6 C 51 48.2 43 48.7 33 48.6 C 23 48.5 16 48.8 9 48.4 C 4 48.2 1.5 46 1.5 42 C 1.4 34 1.7 28 1.5 21 C 1.3 16 1.4 13 1.5 10 C 1.6 5.5 4.5 3.8 9 3.5 Z";
const wideContour = "M 14 3.5 C 38 3 59 3.6 82 3.3 C 108 3 132 3.6 155 3.2 C 182 2.8 205 3.1 223 3.8 C 232 4.2 237 7 237 12 C 237.2 20 236.2 26 236.5 34 C 236.6 40 236 44 235.4 47 C 234.6 51 230 52.5 222 52.5 C 198 52.4 176 53 153 52.7 C 128 52.2 108 52.8 82 52.6 C 57 52.5 37 52.9 15 52.5 C 7 52.3 3 49.5 3 45 C 2.8 37 3.4 29 3 22 C 2.7 17 2.8 13 3 10 C 3.3 5.5 7.5 3.8 14 3.5 Z";
const multilineContour = "M 14 4 C 35 3.5 56 4.3 78 4 C 101 3.7 124 4.5 145 4 C 166 3.5 188 3.8 203 4.5 C 211 5 216 8 216 14 C 216.4 29 215.5 42 216 55 C 216.4 69 215.8 78 215.5 83 C 215 89 210 92 202 92 C 181 92 163 92.7 142 92.3 C 120 91.7 101 92.5 79 92 C 57 91.5 36 92.4 15 92 C 7 91.7 4 88 4 82 C 3.5 67 4.4 53 4 40 C 3.6 28 3.9 20 4 14 C 4.1 8 7.5 4.3 14 4 Z";
const landscapeContour = "M 18 6 C 68 5 121 6.7 177 6 C 233 5.3 290 7 344 6 C 400 5 456 5.6 500 6.5 C 509 7 514 11 514 19 C 514.7 59 513.3 98 514 137 C 514.6 180 513.7 215 513.5 240 C 513 249 508 254 499 254 C 448 253.5 397 255.2 343 254.3 C 287 253.3 231 255 177 254 C 119 253 66 254.8 19 254 C 10 253.7 6 249 6 240 C 5.3 199 6.7 159 6 120 C 5.3 79 5.8 46 6 19 C 6.1 11 10 6.3 18 6 Z";
const portraitContour = "M 18 6 C 43 5.5 72 6.7 106 6 C 137 5.3 168 7 198 6 C 230 5 259 5.7 281 6.5 C 289 7 294 11 294 20 C 294.7 80 293.2 135 294 191 C 294.7 250 293.7 309 293.5 360 C 293 369 288 374 279 374 C 251 373.4 226 375.1 196 374.3 C 165 373.3 136 375 105 374 C 75 373.2 46 374.8 20 374 C 11 373.7 6 369 6 360 C 5.2 304 6.7 248 6 191 C 5.3 130 5.8 77 6 20 C 6.1 11 10 6.4 18 6 Z";
const overlayContour = "M 18 6 C 48 5.5 83 6.7 123 6 C 163 5.3 202 7 238 6 C 277 5 316 5.7 341 6.5 C 349 7 354 11 354 20 C 354.7 64 353.2 105 354 146 C 354.7 190 353.7 227 353.5 260 C 353 269 348 274 339 274 C 305 273.4 273 275.1 237 274.3 C 199 273.3 161 275 122 274 C 86 273.2 50 274.8 20 274 C 11 273.7 6 269 6 260 C 5.2 220 6.7 179 6 138 C 5.3 94 5.8 55 6 20 C 6.1 11 10 6.4 18 6 Z";
export const paths = {
  compact: {
    viewBox: "0 0 100 52",
    rest: compactContour,
    subtle: compactContour.replace("19 3 26 3.4 35 3.2", "19 2.8 26 3.1 35 3.15").replace("79 48.4 72 48.9 62 48.6", "79 48.7 72 49 62 48.5"),
    hover: "M 9 3.5 C 19 2.6 26 2.5 35 3.1 C 46 4.2 55 4.3 65 3.5 C 76 2.6 83 3.2 90 3.6 C 95 4 98 6.5 98 11 C 97.3 19 97.4 25 98 32 C 98.2 37 97.4 40 97 43 C 96.6 47 93.8 48.5 89 48.5 C 79 49.1 72 49.2 62 48.4 C 51 47.7 43 48.2 33 49 C 23 49.1 16 48.8 9 48.4 C 4 48.2 1.5 46 1.5 42 C 2.1 34 2 28 1.4 21 C 1.1 16 1.4 13 1.5 10 C 1.6 5.5 4.5 3.8 9 3.5 Z",
    subtleC: compactContour.replace("19 3 26 3.4 35 3.2", "19 3.3 26 3.7 35 3.4").replace("79 48.4 72 48.9 62 48.6", "79 48.2 72 48.5 62 48.4"),
    hoverC: "M 9 3.5 C 19 3.8 26 4.2 35 3.8 C 46 2.7 55 2.6 65 3.3 C 76 4 83 3.7 90 3.6 C 95 4 98 6.5 98 11 C 98.4 19 98 25 97.2 32 C 96.9 37 97.4 40 97 43 C 96.6 47 93.8 48.5 89 48.5 C 79 48 72 47.7 62 48.2 C 51 49.2 43 49.1 33 48.3 C 23 47.9 16 48.2 9 48.4 C 4 48.2 1.5 46 1.5 42 C 1 34 1.2 28 2.1 21 C 2.2 16 1.4 13 1.5 10 C 1.6 5.5 4.5 3.8 9 3.5 Z",
  },
  wide: {
    viewBox: "0 0 240 56",
    rest: wideContour,
    subtle: wideContour.replace("38 3 59 3.6 82 3.3", "38 2.8 59 3.2 82 3.2").replace("198 52.4 176 53 153 52.7", "198 52.7 176 53.2 153 52.6"),
    hover: wideContour.replace("38 3 59 3.6 82 3.3", "38 2.5 59 2.7 82 3.1").replace("108 3 132 3.6 155 3.2", "108 3.8 132 4.3 155 3.5").replace("198 52.4 176 53 153 52.7", "198 53.1 176 53.4 153 52.5"),
    subtleC: wideContour.replace("38 3 59 3.6 82 3.3", "38 3.3 59 3.9 82 3.5").replace("198 52.4 176 53 153 52.7", "198 52.2 176 52.6 153 52.5"),
    hoverC: wideContour.replace("38 3 59 3.6 82 3.3", "38 3.7 59 4.2 82 3.7").replace("108 3 132 3.6 155 3.2", "108 2.7 132 2.8 155 3.1").replace("198 52.4 176 53 153 52.7", "198 52 176 51.9 153 52.3"),
  },
  multiline: {
    viewBox: "0 0 220 96",
    rest: multilineContour,
    subtle: multilineContour.replace("35 3.5 56 4.3 78 4", "35 3.3 56 4 78 3.9"),
    hover: multilineContour.replace("35 3.5 56 4.3 78 4", "35 3 56 3.5 78 3.8").replace("181 92 163 92.7 142 92.3", "181 92.7 163 93.2 142 92.1"),
    subtleC: multilineContour.replace("35 3.5 56 4.3 78 4", "35 3.8 56 4.6 78 4.2"),
    hoverC: multilineContour.replace("35 3.5 56 4.3 78 4", "35 4.1 56 5 78 4.4").replace("181 92 163 92.7 142 92.3", "181 91.6 163 91.8 142 92"),
  },
  landscape: {
    viewBox: "0 0 520 260",
    rest: landscapeContour,
    subtle: landscapeContour.replace("68 5 121 6.7 177 6", "68 4.7 121 6.2 177 5.8"),
    hover: landscapeContour.replace("68 5 121 6.7 177 6", "68 4.2 121 5.4 177 5.5").replace("448 253.5 397 255.2 343 254.3", "448 254.4 397 256.4 343 254.1"),
    subtleC: landscapeContour.replace("68 5 121 6.7 177 6", "68 5.4 121 7.2 177 6.2"),
    hoverC: landscapeContour.replace("68 5 121 6.7 177 6", "68 6 121 8 177 6.6").replace("448 253.5 397 255.2 343 254.3", "448 252.7 397 254 343 253.9"),
  },
  portrait: {
    viewBox: "0 0 300 380",
    rest: portraitContour,
    subtle: portraitContour.replace("294.7 80 293.2 135 294 191", "295 80 293.5 135 294 191"),
    hover: portraitContour.replace("294.7 80 293.2 135 294 191", "295.5 80 294.1 135 294.2 191").replace("5.2 304 6.7 248 6 191", "4.4 304 5.8 248 5.8 191"),
    subtleC: portraitContour.replace("294.7 80 293.2 135 294 191", "294.4 80 292.9 135 293.9 191"),
    hoverC: portraitContour.replace("294.7 80 293.2 135 294 191", "293.9 80 292.3 135 293.8 191").replace("5.2 304 6.7 248 6 191", "6 304 7.6 248 6.2 191"),
  },
  overlay: {
    viewBox: "0 0 360 280",
    rest: overlayContour,
    subtle: overlayContour.replace("48 5.5 83 6.7 123 6", "48 5.2 83 6.3 123 5.9"),
    hover: overlayContour.replace("48 5.5 83 6.7 123 6", "48 4.7 83 5.6 123 5.6").replace("305 273.4 273 275.1 237 274.3", "305 274.2 273 276.2 237 274.1"),
    subtleC: overlayContour.replace("48 5.5 83 6.7 123 6", "48 5.8 83 7.1 123 6.1"),
    hoverC: overlayContour.replace("48 5.5 83 6.7 123 6", "48 6.3 83 7.8 123 6.4").replace("305 273.4 273 275.1 237 274.3", "305 272.6 273 274 237 273.9"),
  },
} as const;
export type RawProportion = keyof typeof paths;

interface PresentationContour {
  viewBox: string;
  rest: string;
  subtle: string;
  hover: string;
  subtleC: string;
  hoverC: string;
}

// Original assets use proportion-specific authoring coordinates. Normalize the
// finite drawings so descriptor changes never reuse another viewBox's coordinates.
// This only handles our fixed M/C/Z pairs, not consumer paths or a morph engine.
export const presentationPaths = Object.fromEntries(Object.entries(paths).map(([name, pair]) => {
  const [, , width, height] = pair.viewBox.split(" ").map(Number);
  const normalize = (data: string) => {
    let coordinate = 0;
    return data.replace(/-?\d+(?:\.\d+)?/g, value => {
      const extent = coordinate++ % 2 === 0 ? width : height;
      return String(Number((Number(value) * 100 / extent).toFixed(5)));
    });
  };
  return [name, { viewBox: "0 0 100 100", rest: normalize(pair.rest), subtle: normalize(pair.subtle), hover: normalize(pair.hover), subtleC: normalize(pair.subtleC), hoverC: normalize(pair.hoverC) }];
})) as Record<RawProportion, PresentationContour>;
