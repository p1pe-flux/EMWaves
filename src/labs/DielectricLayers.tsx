import { useMemo, useState } from 'react';
import { DielectricLayerConstruction } from '../components/DielectricLayerConstruction';
import { ParameterField } from '../components/ParameterField';
import { ResetParametersButton } from '../components/ResetParametersButton';
import { DEFAULT_DIELECTRIC_LAYERS, solveDielectricLayers } from '../domain/dielectricLayers';
import { useI18n } from '../i18n';
import '../styles/single-stub-lab.css';

const defaultFields = {
  eta2: String(DEFAULT_DIELECTRIC_LAYERS.eta2), d2: String(DEFAULT_DIELECTRIC_LAYERS.d2),
  eta3: String(DEFAULT_DIELECTRIC_LAYERS.eta3), d3: String(DEFAULT_DIELECTRIC_LAYERS.d3),
};

export default function DielectricLayers() {
  const { t } = useI18n();
  const [fields, setFields] = useState(defaultFields);
  const [revision, setRevision] = useState(0);
  const calculation = useMemo(() => {
    if (Object.values(fields).some(value => !value.trim())) return { error: ['Enter the four layer parameters.', 'Completá los cuatro parámetros de las capas.'] as const };
    const input = { eta2: Number(fields.eta2), d2: Number(fields.d2), eta3: Number(fields.eta3), d3: Number(fields.d3) };
    if (input.eta2 <= 0 || input.eta3 <= 0) return { error: ['Wave impedances must be positive.', 'Las impedancias de onda deben ser positivas.'] as const };
    if (input.d2 < 0 || input.d3 < 0) return { error: ['Layer thicknesses must be zero or greater.', 'Los espesores deben ser mayores o iguales que cero.'] as const };
    try {
      return { solution: solveDielectricLayers(input) };
    } catch (error) {
      if (!(error instanceof RangeError)) throw error;
      return { error: ['These parameters exceed the numerical range of the model.', 'Estos parámetros exceden el rango numérico del modelo.'] as const };
    }
  }, [fields]);

  function edit(field: keyof typeof fields, value: string) {
    setFields(current => ({ ...current, [field]: value }));
    setRevision(current => current + 1);
  }
  function reset() {
    setFields(defaultFields);
    setRevision(current => current + 1);
  }

  return <div className="ssl-layout dielectric-layout">
    <aside className="control-column">
      <section className="panel parameters-panel parameters-panel--compact" aria-labelledby="dielectric-parameters">
        <div className="panel-heading"><h2 id="dielectric-parameters">{t('Parameters', 'Parámetros')}</h2><ResetParametersButton onClick={reset} /></div>
        {([2, 3] as const).map(layer => <fieldset className="dielectric-fields" key={layer}>
          <legend>{t('Layer ', 'Capa ') + layer}</legend>
          <div className="parameter-grid">
            <ParameterField label={t('Relative wave impedance of layer ', 'Impedancia de onda relativa de la capa ') + layer}
              tex={'\\eta_' + layer} unit="η₀" min={0} value={fields[`eta${layer}`]} onChange={value => edit(`eta${layer}`, value)} />
            <ParameterField label={t('Thickness in wavelengths of layer ', 'Espesor en longitudes de onda de la capa ') + layer}
              tex={'d_' + layer} unit={layer === 2 ? 'λ₂' : 'λ₃'} min={0} value={fields[`d${layer}`]} onChange={value => edit(`d${layer}`, value)} />
          </div>
        </fieldset>)}
        {calculation.error && <p className="input-error" role="alert">{t(calculation.error[0], calculation.error[1])}</p>}
      </section>
    </aside>
    <div className="ssl-workspace">
      {calculation.solution && <DielectricLayerConstruction key={revision} solution={calculation.solution} />}
    </div>
  </div>;
}
