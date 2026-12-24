import { DomainError } from './errors';
import { impedanceToReflection, solveLine, type ComplexValue } from './transmission';

/** Both exterior half-spaces are air. Each thickness is in its own medium's wavelengths. */
export type DielectricLayersInput = {
  eta2: number;
  eta3: number;
  d2: number;
  d3: number;
};

export const DEFAULT_DIELECTRIC_LAYERS: Readonly<DielectricLayersInput> = Object.freeze({
  eta2: 0.5,
  eta3: 2,
  d2: 1 / 8,
  d3: 3 / 4,
});

export type DielectricLayersSolution = {
  input: DielectricLayersInput;
  /** E/H looking to the right at the 2–3 interface and at the entrance, in units of η₀. */
  interfaceImpedance: ComplexValue;
  inputImpedance: ComplexValue;
  /** Reflection of the incident electric field at the entrance, referred to air. */
  reflection: ComplexValue;
};

export type DielectricLayersReading = {
  /** Instantaneous chart reference and physical E/H, both in units of η₀. */
  reference: number;
  impedance: ComplexValue;
  normalizedImpedance: ComplexValue;
  reflection: ComplexValue;
  /** Distances already traversed from right to left, in λ₃ and λ₂ respectively. */
  distance3: number;
  distance2: number;
};

const AIR = { re: 1, im: 0 };

/** At normal incidence, tangential E and H obey the lossless line transfer equations. */
function propagate(load: ComplexValue, reference: number, distance: number): ComplexValue {
  const line = solveLine({
    z0: reference,
    load: { kind: 'impedance', resistance: load.re, reactance: load.im },
    lengthInWavelengths: distance,
  });
  // A representable endpoint can hide a pole-sized intermediate value after a full rotation.
  const exceedsMaximum = !Number.isFinite(line.vswr * reference);
  const losesMinimum = reference / line.vswr === 0;
  if (distance > 0 && (exceedsMaximum || losesMinimum)) {
    const phase = Math.atan2(line.loadReflection.im, line.loadReflection.re);
    const maximumAt = (phase < 0 ? phase + 2 * Math.PI : phase) / (4 * Math.PI);
    const minimumAt = maximumAt < 0.25 ? maximumAt + 0.25 : maximumAt - 0.25;
    if ((exceedsMaximum && distance >= maximumAt) || (losesMinimum && distance >= minimumAt)) {
      throw new DomainError('numeric.range');
    }
  }
  if (line.inputImpedance === null) throw new DomainError('numeric.range');
  return distance % 0.5 === 0 ? load : line.inputImpedance;
}

export function solveDielectricLayers(input: DielectricLayersInput): DielectricLayersSolution {
  const { eta2, eta3, d2, d3 } = input;
  const interfaceImpedance = propagate(AIR, eta3, d3);
  const inputImpedance = propagate(interfaceImpedance, eta2, d2);
  return { input: { ...input }, interfaceImpedance, inputImpedance, reflection: impedanceToReflection(inputImpedance) };
}

function interpolateReference(start: number, end: number, progress: number): number {
  if (progress === 0 || start === end) return start;
  if (progress === 1) return end;
  return (1 - progress) * start + progress * end;
}

function reading(reference: number, impedance: ComplexValue, distance3: number, distance2: number): DielectricLayersReading {
  const normalizedImpedance = { re: impedance.re / reference, im: impedance.im / reference };
  return { reference, impedance, normalizedImpedance, reflection: impedanceToReflection(normalizedImpedance), distance3, distance2 };
}

/** Steps 0–5: far face, traverse 3, change to η₂, traverse 2, change to air, final reading. */
export function sampleDielectricLayers(
  solution: DielectricLayersSolution,
  step: number,
  progress: number,
): DielectricLayersReading {
  if (!Number.isInteger(step) || step < 0 || step > 5) throw new RangeError('Unknown dielectric-layer step.');
  if (!Number.isFinite(progress) || progress < 0 || progress > 1) throw new DomainError('projection.invalid-progress');
  const { eta2, eta3, d2, d3 } = solution.input;
  switch (step) {
    case 0:
      return reading(eta3, AIR, 0, 0);
    case 1: {
      const distance = progress * d3;
      return reading(eta3, propagate(AIR, eta3, distance), distance, 0);
    }
    case 2:
      return reading(interpolateReference(eta3, eta2, progress), solution.interfaceImpedance, d3, 0);
    case 3: {
      const distance = progress * d2;
      return reading(eta2, propagate(solution.interfaceImpedance, eta2, distance), d3, distance);
    }
    case 4:
      return reading(interpolateReference(eta2, 1, progress), solution.inputImpedance, d3, d2);
    default:
      return reading(1, solution.inputImpedance, d3, d2);
  }
}
