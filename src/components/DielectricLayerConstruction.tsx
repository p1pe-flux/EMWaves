import { useId, useMemo } from 'react';
import { DielectricLayerDiagram } from './DielectricLayerDiagram';
import { DielectricSmithChart } from './DielectricSmithChart';
import { Formula } from './Formula';
import { StepExplanation } from './StepExplanation';
import { easeProgress } from './singleStubConstructionGeometry';
import { useStepPlayback } from './useStepPlayback';
import { sampleDielectricLayers } from '../domain/dielectricLayers';
import type { DielectricLayersReading, DielectricLayersSolution } from '../domain/dielectricLayers';
import { useI18n } from '../i18n';
import { complexTex, formatNumber, texNumber } from '../math/format';
import '../styles/single-stub.css';
import '../styles/dielectric-layers.css';

const steps = [
  { duration: 0, title: ['Start at the exit face', 'Partir de la cara de salida'] },
  { duration: 3600, title: ['Traverse layer 3', 'Recorrer la capa 3'] },
  { duration: 1600, title: ['Change reference at the interface', 'Cambiar de referencia en la interfaz'] },
  { duration: 2400, title: ['Traverse layer 2', 'Recorrer la capa 2'] },
  { duration: 1600, title: ['Use the incident medium as reference', 'Tomar el medio incidente como referencia'] },
  { duration: 900, title: ['Read the input reflection', 'Leer la reflexión en la entrada'] },
] satisfies readonly { duration: number; title: [string, string] }[];

type Translate = (english: string, spanish: string) => string;

function lesson(step: number, reading: DielectricLayersReading, solution: DielectricLayersSolution, t: Translate) {
  const { input } = solution;
  let content;
  if (step === 0) {
    content = <>
      <p>{t('The wave arrives from the left. To find the reflection it sees, start on the right. The air beyond layer 3 extends to infinity and presents its wave impedance to that layer.', 'La onda incide desde la izquierda. Para hallar la reflexión que ve al entrar, empezá por la derecha. El aire que se extiende más allá de la capa 3 presenta su impedancia de onda a esa capa.')}</p>
      <Formula display tex={'z_{3,R}=\\frac{\\eta_0}{\\eta_3}=' + complexTex(reading.normalizedImpedance)} />
      <Formula display tex={'\\Gamma_{3,R}=\\frac{z_{3,R}-1}{z_{3,R}+1}=' + complexTex(reading.reflection, 4)} />
    </>;
  } else if (step === 1 || step === 3) {
    const inThird = step === 1;
    const layer = inThird ? 3 : 2;
    const thickness = inThird ? input.d3 : input.d2;
    const distance = inThird ? reading.distance3 : reading.distance2;
    const matched = reading.reflection.re === 0 && reading.reflection.im === 0;
    content = <>
      <p>{thickness === 0
        ? t('The two faces coincide because the thickness is zero. The reading plane, impedance and reflection all stay at their starting values.', 'Las dos caras coinciden porque el espesor es cero. El plano de lectura, la impedancia y la reflexión conservan sus valores iniciales.')
        : matched
          ? t('Move the reading plane toward the left face. This layer sees a matched impedance, so the point stays at the center of the Smith chart throughout the traversal.', 'Mové el plano de lectura hacia la cara izquierda. La impedancia que ve esta capa está adaptada, por lo que el punto permanece en el centro del diagrama de Smith durante todo el recorrido.')
          : t('Move the reading plane toward the left face. Inside this lossless layer the reflection point moves clockwise at constant radius. Each half wavelength completes one turn.', 'Mové el plano de lectura hacia la cara izquierda. Dentro de esta capa sin pérdidas, el punto gira en sentido horario a radio constante. Cada media longitud de onda completa una vuelta.')}</p>
      <Formula display tex={'\\Gamma_' + layer + '(s)=\\Gamma_{' + layer + ',R}\\,e^{-\\iu 2\\beta_' + layer + ' s}'} />
      <Formula display tex={'s=' + texNumber(distance, 4) + '\\,\\lambda_' + layer + ',\\qquad \\Gamma_' + layer + '(s)=' + complexTex(reading.reflection, 4)} />
    </>;
  } else if (step === 2 || step === 4) {
    const internal = step === 2;
    content = <>
      <p>{internal
        ? t('At the interface the tangential electric and magnetic fields are continuous. Their ratio Z stays fixed at this plane. Read that same impedance using the wave impedance of layer 2 as the new reference.', 'Las componentes tangenciales de los campos eléctrico y magnético son continuas en la interfaz. Su cociente Z se conserva en ese plano. Leé esa misma impedancia tomando como nueva referencia la impedancia de onda de la capa 2.')
        : t('Keep the reading plane at the entrance. Express the impedance seen looking into the stack relative to the air on the incident side.', 'Mantené el plano de lectura en la entrada. Expresá la impedancia que presentan las dos capas respecto del aire del lado incidente.')}</p>
      <Formula display tex={internal ? '\\eta_{\\rm ref}:\\;\\eta_3\\longrightarrow\\eta_2' : '\\eta_{\\rm ref}:\\;\\eta_2\\longrightarrow\\eta_0'} />
      <Formula display tex={'z=\\frac{Z}{\\eta_{\\rm ref}}=' + complexTex(reading.normalizedImpedance, 4)} />
    </>;
  } else {
    const { reflection } = reading;
    const reflectedPercent = 100 * (reflection.re ** 2 + reflection.im ** 2);
    content = <>
      <p>{t('At the entrance, the reflection coefficient is the ratio of reflected to incident electric field. Its squared magnitude gives the fraction of incident power reflected by both layers together.', 'En la entrada, el coeficiente de reflexión es el cociente entre el campo eléctrico reflejado y el incidente. Su módulo al cuadrado da la fracción de potencia incidente que reflejan las dos capas en conjunto.')}</p>
      <Formula display tex={'\\Gamma_{\\rm in}=\\frac{Z_{\\rm in}-\\eta_0}{Z_{\\rm in}+\\eta_0}=' + complexTex(reflection, 5)} />
      <Formula display tex={'\\mathcal{R}=|\\Gamma_{\\rm in}|^2=' + texNumber(reflectedPercent, 2) + '\\,\\%'} />
    </>;
  }
  return <><h4>{t(...steps[step].title)}</h4>{content}</>;
}

export function DielectricLayerConstruction({ solution }: { solution: DielectricLayersSolution }) {
  const { t } = useI18n();
  const id = useId();
  const playback = useStepPlayback(steps, '');
  const step = playback.stage;
  const progress = easeProgress(playback.progress);
  const reading = sampleDielectricLayers(solution, step, progress);
  const figureProps = { solution, step, progress, reading };
  const measurements = useMemo(() => steps.map((_, index) =>
    lesson(index, sampleDielectricLayers(solution, index, 1), solution, t)), [solution, t]);

  return <section className="ss-construction dielectric-construction" aria-label={t('Dielectric layer construction', 'Construcción de dos capas dieléctricas')}
    aria-busy={playback.playing} data-stage={step} data-playing={playback.playing}>
    <div className="ss-construction__toolbar">
      <div className="dielectric-readings">
        <h3>{t('At the reading plane', 'En el plano de lectura')}</h3>
        <Formula tex={'\\eta_{\\rm ref}/\\eta_0=' + texNumber(reading.reference, 4)} />
        <Formula tex={'Z/\\eta_0=' + complexTex(reading.impedance, 4)} />
      </div>
      <div className="ss-playback">
        <div className="ss-playback__buttons">
          <span className="ss-step-count">{step + 1} / {steps.length}</span>
          <button type="button" aria-disabled={!playback.canPrevious} onClick={playback.previous}>{t('Previous', 'Anterior')}</button>
          <button type="button" className="ss-playback__next" aria-disabled={!playback.canNext} onClick={playback.next}>{t('Next', 'Siguiente')}</button>
          <button type="button" onClick={playback.restart}>{t('Restart', 'Reiniciar')}</button>
        </div>
        <label className="ss-speed" htmlFor={id + '-speed'}>
          <span>{t('Movement speed', 'Velocidad')}</span><output>{formatNumber(playback.speed, 2)}×</output>
          <input id={id + '-speed'} aria-label={t('Movement speed', 'Velocidad')} aria-valuetext={formatNumber(playback.speed, 2) + t(' times normal speed', ' veces la velocidad normal')}
            type="range" min="0.25" max="4" step="0.25" value={playback.speed} onChange={event => playback.setSpeed(Number(event.target.value))} />
        </label>
      </div>
    </div>
    <div className="ss-construction__body">
      <div className="ss-construction__visual"><div className="ss-construction__chart"><DielectricSmithChart {...figureProps} /></div></div>
      <div className="ss-construction__details">
        <div className="ss-construction__circuit"><DielectricLayerDiagram {...figureProps} /></div>
        <div className="ss-construction__lesson" role="region" aria-label={t(...steps[step].title)} tabIndex={0}>
          <StepExplanation active={lesson(step, reading, solution, t)} measurements={measurements} />
        </div>
      </div>
    </div>
    {playback.reducedMotion && <p className="ss-motion-note">{t('Reduced motion is enabled.', 'La preferencia de movimiento reducido está activa.')}</p>}
  </section>;
}
