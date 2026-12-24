import { sampleDielectricLayers } from '../domain/dielectricLayers';
import { useI18n } from '../i18n';
import { formatNumber } from '../math/format';
import type { DielectricFigureProps } from './DielectricLayerDiagram';
import { rotationPath } from './singleStubConstructionGeometry';
import { SmithChart, type SmithConstruction } from './SmithChart';

const origin = { re: 0, im: 0 };

export function DielectricSmithChart({ solution, reading, step, progress }: DielectricFigureProps) {
  const { t } = useI18n();
  const propagation = step === 1 || step === 3;
  const renormalization = step === 2 || step === 4;
  const paths: NonNullable<SmithConstruction['paths']> = [];
  const circles: NonNullable<SmithConstruction['circles']> = [];

  if (propagation) {
    const start = sampleDielectricLayers(solution, step, 0).reflection;
    const distance = step === 1 ? reading.distance3 : reading.distance2;
    const radius = Math.hypot(start.re, start.im);
    if (radius > 0) {
      circles.push({ id: 'layer-reflection-circle', center: origin, radius, dashed: true, color: 'var(--blue)', opacity: 0.5 });
      if (distance > 0) {
        // Each half wavelength retraces the same circle; keep long layers bounded.
        paths.push({ id: 'layer-propagation', points: rotationPath(start, Math.min(distance, 0.5)), color: 'var(--blue)' });
      }
    }
  } else if (renormalization && progress > 0) {
    const originalReference = step === 2 ? solution.input.eta3 : solution.input.eta2;
    if (reading.reference !== originalReference) {
      const points = Array.from({ length: 49 }, (_, k) => sampleDielectricLayers(solution, step, progress * k / 48).reflection);
      paths.push({ id: 'layer-reference-change', points, dashed: true, color: 'var(--teal)' });
    }
  } else if (step === 5 && progress > 0) {
    paths.push({
      id: 'entrance-reflection',
      points: [origin, { re: progress * reading.reflection.re, im: progress * reading.reflection.im }],
      color: 'var(--teal)',
    });
  }

  const chart: SmithConstruction = {
    grid: 'impedance',
    paths,
    circles,
    markers: [{
      id: 'dielectric-reading',
      label: step === 5 ? '\\Gamma_{\\mathrm{in}}' : '\\Gamma',
      point: reading.reflection,
      color: 'var(--coral)',
    }],
    ariaLabel: t('Impedance Smith chart. Reference ', 'Diagrama de Smith de impedancias. Referencia ')
      + formatNumber(reading.reference, 4) + ' η₀. '
      + t('Real part of the reflection coefficient ', 'Parte real del coeficiente de reflexión ')
      + formatNumber(reading.reflection.re, 4) + t(', imaginary part ', ', parte imaginaria ')
      + formatNumber(reading.reflection.im, 4) + '.',
  };
  return <SmithChart construction={chart} solution={null} length={0} showCurves={false} showGamma={false}
    showSwr={false} interactive={false} onSelectReflection={() => {}} />;
}
