// Fleetwood Mac timeline data.
// Years are best-known approximations; some transitions are fuzzy in real life.
//
// Member.tenures is a list of [startYear, endYear] pairs. A "still active" or
// "until band wound down" tenure uses END_YEAR as its end.
//
// Member.wing controls which side of the stage the chip enters/exits from
// ('L' or 'R'). Founders enter from the left; later joiners alternate.

export const START_YEAR = 1967;
export const END_YEAR = 2024;

export const ERAS = [
  { id: 'blues',      label: 'Blues era',       start: 1967, end: 1974 },
  { id: 'classic',    label: 'Classic era',     start: 1975, end: 1987 },
  { id: 'wilderness', label: 'Wilderness years', start: 1988, end: 1996 },
  { id: 'reunion',    label: 'Reunion era',     start: 1997, end: 2017 },
  { id: 'final',      label: 'Final chapter',   start: 2018, end: END_YEAR },
];

export const MEMBERS = [
  { id: 'mick',     name: 'Mick Fleetwood',     role: 'Drums',          wing: 'L', tenures: [[1967, END_YEAR]] },
  { id: 'green',    name: 'Peter Green',        role: 'Guitar / Vocals', wing: 'L', tenures: [[1967, 1970]] },
  { id: 'spencer',  name: 'Jeremy Spencer',     role: 'Guitar / Vocals', wing: 'L', tenures: [[1967, 1971]] },
  { id: 'jmcvie',   name: 'John McVie',         role: 'Bass',            wing: 'L', tenures: [[1967, END_YEAR]] },
  { id: 'kirwan',   name: 'Danny Kirwan',       role: 'Guitar / Vocals', wing: 'R', tenures: [[1968, 1972]] },
  { id: 'cmcvie',   name: 'Christine McVie',    role: 'Keys / Vocals',   wing: 'R', tenures: [[1970, 1998], [2014, 2022]] },
  { id: 'welch',    name: 'Bob Welch',          role: 'Guitar / Vocals', wing: 'R', tenures: [[1971, 1974]] },
  { id: 'walker',   name: 'Dave Walker',        role: 'Vocals',          wing: 'R', tenures: [[1972, 1973]] },
  { id: 'weston',   name: 'Bob Weston',         role: 'Guitar',          wing: 'R', tenures: [[1972, 1973]] },
  { id: 'lindsey',  name: 'Lindsey Buckingham', role: 'Guitar / Vocals', wing: 'R', tenures: [[1975, 1987], [1997, 2018]] },
  { id: 'stevie',   name: 'Stevie Nicks',       role: 'Vocals',          wing: 'R', tenures: [[1975, 1991], [1997, END_YEAR]] },
  { id: 'burnette', name: 'Billy Burnette',     role: 'Guitar / Vocals', wing: 'R', tenures: [[1987, 1995]] },
  { id: 'vito',     name: 'Rick Vito',          role: 'Guitar / Vocals', wing: 'R', tenures: [[1987, 1991]] },
  { id: 'bramlett', name: 'Bekka Bramlett',     role: 'Vocals',          wing: 'R', tenures: [[1993, 1995]] },
  { id: 'mason',    name: 'Dave Mason',         role: 'Guitar / Vocals', wing: 'R', tenures: [[1993, 1995]] },
  { id: 'campbell', name: 'Mike Campbell',      role: 'Guitar',          wing: 'R', tenures: [[2018, END_YEAR]] },
  { id: 'finn',     name: 'Neil Finn',          role: 'Vocals / Guitar', wing: 'R', tenures: [[2018, END_YEAR]] },
];

// Studio albums only (no live or compilation albums).
// colorA / colorB drive the placeholder cover gradient.
export const ALBUMS = [
  { year: 1968, title: 'Fleetwood Mac',           subtitle: 'Peter Green’s Fleetwood Mac', colorA: '#1f3a5f', colorB: '#0f1d33' },
  { year: 1968, title: 'Mr. Wonderful',           colorA: '#5a3a1f', colorB: '#2c1d0f' },
  { year: 1969, title: 'Then Play On',            colorA: '#4a2f6b', colorB: '#1d1233' },
  { year: 1970, title: 'Kiln House',              colorA: '#6b4a2f', colorB: '#33231d' },
  { year: 1971, title: 'Future Games',            colorA: '#2f6b4a', colorB: '#1d3323' },
  { year: 1972, title: 'Bare Trees',              colorA: '#3a4a2f', colorB: '#1d231d' },
  { year: 1973, title: 'Penguin',                 colorA: '#1f3f5f', colorB: '#0f1f33' },
  { year: 1973, title: 'Mystery to Me',           colorA: '#5f1f3f', colorB: '#33101f' },
  { year: 1974, title: 'Heroes Are Hard to Find', colorA: '#4f3a2f', colorB: '#231d1d' },
  { year: 1975, title: 'Fleetwood Mac',           subtitle: 'The White Album',                  colorA: '#e8e2d5', colorB: '#b8a988', accent: '#3b2a1a' },
  { year: 1977, title: 'Rumours',                 colorA: '#c79a4a', colorB: '#5a3a1a', accent: '#fff5dd' },
  { year: 1979, title: 'Tusk',                    colorA: '#1a1a1a', colorB: '#3a3a3a', accent: '#e0c870' },
  { year: 1982, title: 'Mirage',                  colorA: '#a23a4a', colorB: '#5a1a2a' },
  { year: 1987, title: 'Tango in the Night',      colorA: '#1a4a3a', colorB: '#0a2a1a', accent: '#e8d090' },
  { year: 1990, title: 'Behind the Mask',         colorA: '#2a2a4a', colorB: '#1a1a2a' },
  { year: 1995, title: 'Time',                    colorA: '#3a4a5a', colorB: '#1a2a3a' },
  { year: 2003, title: 'Say You Will',            colorA: '#5a3a6a', colorB: '#2a1a3a' },
];
