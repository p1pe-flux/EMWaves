import { describe, expect, it } from 'vitest';
import { DEFAULT_DIELECTRIC_LAYERS, sampleDielectricLayers, solveDielectricLayers } from './dielectricLayers';
import type { ComplexValue } from './transmission';

function expectComplex(actual: ComplexValue, re: number, im: number) {
  expect(actual.re).toBeCloseTo(re, 11);
  expect(actual.im).toBeCloseTo(im, 11);
}

describe('lossless dielectric layers at normal incidence', () => {
  const exercise = solveDielectricLayers(DEFAULT_DIELECTRIC_LAYERS);

  it('solves exercise 19 viewed from the incident air half-space', () => {
    expectComplex(sampleDielectricLayers(exercise, 0, 1).reflection, -1 / 3, 0);
    expectComplex(exercise.interfaceImpedance, 4, 0);
    expectComplex(sampleDielectricLayers(exercise, 2, 1).reflection, 7 / 9, 0);
    expectComplex(exercise.inputImpedance, 16 / 130, -63 / 130);
    expectComplex(exercise.reflection, -195 / 389, -252 / 389);
    expect(sampleDielectricLayers(exercise, 5, 1).reflection).toEqual(exercise.reflection);
  });

  it('traces every clockwise turn through each layer and uses its own wavelength', () => {
    for (const [step, thickness] of [[1, exercise.input.d3], [3, exercise.input.d2]]) {
      const start = sampleDielectricLayers(exercise, step, 0).reflection;
      for (let i = 0; i <= 60; i++) {
        const fraction = i / 60;
        const distance = thickness * fraction;
        const angle = -4 * Math.PI * distance;
        const current = sampleDielectricLayers(exercise, step, fraction);
        expect(current.distance3).toBeCloseTo(step === 1 ? distance : exercise.input.d3, 12);
        expect(current.distance2).toBeCloseTo(step === 1 ? 0 : distance, 12);
        expectComplex(current.reflection,
          start.re * Math.cos(angle) - start.im * Math.sin(angle),
          start.re * Math.sin(angle) + start.im * Math.cos(angle));
      }
    }
  });

  it('preserves the physical E/H and position throughout each change of reference', () => {
    for (const step of [2, 4]) {
      const previous = sampleDielectricLayers(exercise, step - 1, 1);
      expect(sampleDielectricLayers(exercise, step, 0)).toEqual(previous);
      const end = sampleDielectricLayers(exercise, step, 1);
      expect(end.reference).toBe(step === 2 ? exercise.input.eta2 : 1);
      for (const progress of [0.13, 0.5, 0.8, 1]) {
        const current = sampleDielectricLayers(exercise, step, progress);
        expect(current.reference).toBeGreaterThanOrEqual(Math.min(previous.reference, end.reference));
        expect(current.reference).toBeLessThanOrEqual(Math.max(previous.reference, end.reference));
        expect(current.impedance).toEqual(previous.impedance);
        expect(current.distance2).toBe(previous.distance2);
        expect(current.distance3).toBe(previous.distance3);
        expectComplex(current.normalizedImpedance,
          previous.impedance.re / current.reference, previous.impedance.im / current.reference);
      }
    }
    for (let step = 1; step <= 5; step++) {
      expect(sampleDielectricLayers(exercise, step, 0)).toEqual(sampleDielectricLayers(exercise, step - 1, 1));
    }
  });

  it('reduces to air for zero-thickness or half-wave layers and for a uniform air stack', () => {
    for (const input of [
      { ...DEFAULT_DIELECTRIC_LAYERS, d2: 0, d3: 0 },
      { ...DEFAULT_DIELECTRIC_LAYERS, d2: 1, d3: 1.5 },
      { eta2: 1, eta3: 1, d2: 0.215, d3: 0.37 },
    ]) {
      const result = solveDielectricLayers(input);
      expectComplex(result.inputImpedance, 1, 0);
      expectComplex(result.reflection, 0, 0);
    }
  });

  it('cascades equal materials as one slab with the sum of their thicknesses', () => {
    const split = solveDielectricLayers({ eta2: 1.7, eta3: 1.7, d2: 0.193, d3: 0.274 });
    const merged = solveDielectricLayers({ eta2: 1, eta3: 1.7, d2: 0, d3: 0.467 });
    expectComplex(split.inputImpedance, merged.inputImpedance.re, merged.inputImpedance.im);
    expectComplex(split.reflection, merged.reflection.re, merged.reflection.im);
  });

  it('rejects invalid material ratios, thicknesses and unrepresentable intermediate impedances', () => {
    for (const invalid of [
      { eta2: 0 }, { eta3: -1 }, { d2: -1 }, { d3: Infinity }, { eta2: NaN }, { eta3: 1e200, d3: 0.5 },
    ]) {
      expect(() => solveDielectricLayers({ ...DEFAULT_DIELECTRIC_LAYERS, ...invalid })).toThrow(RangeError);
    }
    // With this thin slab the path never reaches the unrepresentable quarter-wave maximum.
    const thin = solveDielectricLayers({ eta3: 1e200, d3: 1e-210, eta2: 1, d2: 0 });
    expectComplex(thin.inputImpedance, 1, 2 * Math.PI * 1e-10);
  });
});
