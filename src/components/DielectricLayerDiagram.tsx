import { useId } from 'react';
import type { DielectricLayersReading, DielectricLayersSolution } from '../domain/dielectricLayers';
import { useI18n } from '../i18n';
import { formatNumber } from '../math/format';
import '../styles/dielectric-diagram.css';

export interface DielectricFigureProps {
  solution: DielectricLayersSolution;
  step: number;
  progress: number;
  reading: DielectricLayersReading;
}

// The drawing shows the order of the interfaces. Electrical thicknesses use different wavelengths.
const WIDTH = 440;
const EXTERIOR_WIDTH = 78;

function dimension(value: number) {
  return value > 0 && (value < 0.001 || value >= 1000)
    ? value.toExponential(1)
    : formatNumber(value, 4);
}

export function DielectricLayerDiagram({ solution, step, reading }: DielectricFigureProps) {
  const { t } = useI18n();
  const id = useId();
  const { eta2, eta3, d2, d3 } = solution.input;
  const count = Number(d2 > 0) + Number(d3 > 0);
  const layerWidth = count === 0 ? 0 : (WIDTH - 2 * EXTERIOR_WIDTH) / count;
  const left = count === 0 ? WIDTH / 2 : EXTERIOR_WIDTH;
  const middle = left + (d2 > 0 ? layerWidth : 0);
  const right = middle + (d3 > 0 ? layerWidth : 0);
  const readingX = right
    - (d3 > 0 ? (right - middle) * (reading.distance3 / d3) : 0)
    - (d2 > 0 ? (middle - left) * (reading.distance2 / d2) : 0);
  const layers = [
    { medium: 2, sub: '₂', start: left, end: middle, eta: eta2, distance: d2, active: step === 3 },
    { medium: 3, sub: '₃', start: middle, end: right, eta: eta3, distance: d3, active: step === 0 || step === 1 },
  ];

  return <svg className="dielectric-diagram" viewBox={'0 0 ' + WIDTH + ' 176'} role="img"
    aria-label={t('Two dielectric layers at normal incidence', 'Dos capas dieléctricas a incidencia normal')} aria-describedby={id}>
    <desc id={id}>{t(
      'The incident wave travels from left to right, from air through layers 2 and 3 into air. The reading plane moves from right to left. Layer widths are schematic.',
      'La onda incide de izquierda a derecha, desde el aire a través de las capas 2 y 3 hacia el aire. El plano de lectura se recorre de derecha a izquierda. Los anchos son esquemáticos.',
    )} {t('Distance traversed', 'Distancia recorrida')}{' ' + dimension(reading.distance3) + ' λ₃, ' + dimension(reading.distance2) + ' λ₂.'}</desc>
    <text className="dielectric-diagram__incident" x="3" y="19">{t('Incident wave', 'Onda incidente')}</text>
    <path className="dielectric-diagram__arrow" d="M127 14h46m-6-4 6 4-6 4" />
    <rect className="dielectric-diagram__air" x="1" y="34" width={WIDTH - 2} height="88" />
    <g className="dielectric-diagram__air-label" textAnchor="middle">
      <text x={left / 2} y="71">{t('Air', 'Aire')}</text>
      <text className="dielectric-diagram__quantity" x={left / 2} y="95">η₁ = η₀</text>
      <text x={(right + WIDTH) / 2} y="71">{t('Air', 'Aire')}</text>
      <text className="dielectric-diagram__quantity" x={(right + WIDTH) / 2} y="95">η₄ = η₀</text>
    </g>
    {layers.filter(layer => layer.distance > 0).map(layer => {
      const center = (layer.start + layer.end) / 2;
      return <g key={layer.medium} data-medium={layer.medium} data-active={layer.active} textAnchor="middle">
        <rect className={'dielectric-diagram__layer dielectric-diagram__layer--' + layer.medium}
          x={layer.start} y="34" width={layer.end - layer.start} height="88" />
        {layer.active && <path className="dielectric-diagram__active" d={'M' + layer.start + ' 35H' + layer.end} />}
        <text className="dielectric-diagram__layer-label" x={center} y="61">{t('Layer ', 'Capa ') + layer.medium}</text>
        <text className="dielectric-diagram__quantity" x={center} y="84">{'η' + layer.sub + ' = ' + dimension(layer.eta) + ' η₀'}</text>
        <text className="dielectric-diagram__quantity" x={center} y="106">{'d' + layer.sub + ' = ' + dimension(layer.distance) + ' λ' + layer.sub}</text>
      </g>;
    })}
    {[...new Set([left, middle, right])].map(x => <path key={x} className="dielectric-diagram__interface" d={'M' + x + ' 30V126'} />)}
    <g className="dielectric-diagram__plane" data-reading-x={readingX} transform={'translate(' + readingX + ' 0)'}>
      <path d="M0 122v13" className="dielectric-diagram__plane-line" />
      <path d="M0 127l-5 8h10z" fill="currentColor" />
      <text x="0" y="155" textAnchor="middle">{t('Reading plane', 'Plano de lectura')}</text>
    </g>
  </svg>;
}
