export const laboratories = [
  ['introduction-to-smith-chart', 'Introduction to Smith Chart', 'Introducción al diagrama de Smith'],
  ['single-stub-matching', 'Single-Stub Matching', 'Adaptación con un stub'],
  ['series-stub-matching', 'Series-Stub Matching', 'Adaptación con un stub en serie'],
  ['lc-matching', 'LC Matching', 'Adaptación con L y C'],
  ['quarter-wave-transformer', 'Quarter-Wave Transformer', 'Transformador de cuarto de onda'],
  ['double-stub-matching', 'Double-Stub Matching', 'Adaptación con dos stubs'],
  ['dielectric-layers', 'Two dielectric layers', 'Dos capas dieléctricas'],
] as const;

export const matchingLabs = [
  ['single-stub-matching', 'Adaptación con un stub', 'ss'],
  ['series-stub-matching', 'Adaptación con un stub en serie', 'series'],
  ['lc-matching', 'Adaptación con L y C', 'lc'],
  ['quarter-wave-transformer', 'Transformador de cuarto de onda', 'qw'],
  ['double-stub-matching', 'Adaptación con dos stubs', 'ds'],
] as const;

export const allRoutes = [
  ...laboratories.map(([slug, , title]) => ['#/labs/' + slug, title]),
  ...laboratories.map(([slug, , title]) => ['#/guides/' + slug, title]),
] as const;
