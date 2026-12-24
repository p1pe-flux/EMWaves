import { useI18n } from '../i18n';
import '../styles/dielectric-diagram.css';

export function DielectricLayerConcept() {
  const { t } = useI18n();
  return (
    <svg className="dielectric-diagram dielectric-diagram--concept" viewBox="0 0 480 190" role="img"
      aria-label={t(
        'Air, layer 2, layer 3, then air. At the entrance the incident wave travels right and the reflected wave travels left. Only the transmitted wave leaves the exit face.',
        'Aire, capa 2, capa 3 y aire. En la entrada, la onda incidente viaja hacia la derecha y la reflejada hacia la izquierda. Por la cara de salida solo emerge la onda transmitida.',
      )} textAnchor="middle">
      <rect className="dielectric-diagram__air" x="0" y="32" width="480" height="116" />
      <g className="dielectric-diagram__air-label">
        <text x="110" y="17">{t('Entrance', 'Entrada')}</text>
        <text x="240" y="17">{t('Interface', 'Interfaz')}</text>
        <text x="370" y="17">{t('Exit', 'Salida')}</text>
        {[55, 425].map(x => <text key={x} x={x} y="83">{t('Air', 'Aire')}</text>)}
        <text className="dielectric-diagram__quantity" x="55" y="105">η₁ = η₀</text>
        <text className="dielectric-diagram__quantity" x="425" y="105">η₄ = η₀</text>
      </g>
      <g className="dielectric-diagram__quantity" color="var(--teal)">
        <text x="22" y="58">E₁⁺</text>
        <path className="dielectric-diagram__arrow" d="M41 52H96m-6-4 6 4-6 4" />
        <text x="392" y="58">E₄⁺</text>
        <path className="dielectric-diagram__arrow" d="M411 52H466m-6-4 6 4-6 4" />
      </g>
      <g className="dielectric-diagram__quantity" color="var(--coral)">
        <text x="87" y="135">E₁⁻</text>
        <path className="dielectric-diagram__arrow" d="M68 129H13m6-4-6 4 6 4" />
      </g>
      {(['₂', '₃'] as const).map((sub, index) => (
        <g key={sub} transform={'translate(' + (110 + index * 130) + ' 0)'}>
          <rect className={'dielectric-diagram__layer--' + (index + 2)} y="32" width="130" height="116" />
          <text className="dielectric-diagram__layer-label" x="65" y="81">{t('Layer ', 'Capa ') + (index + 2)}</text>
          <text className="dielectric-diagram__quantity" x="65" y="107">{'η' + sub + ',  β' + sub + ',  λ' + sub}</text>
          <path className="dielectric-diagram__interface" fill="none" d="M0 171H47M83 171H130M6 167l-6 4 6 4M124 167l6 4-6 4" />
          <text className="dielectric-diagram__quantity" x="65" y="176">{'d' + sub}</text>
        </g>
      ))}
      <path className="dielectric-diagram__interface" d="M110 27V179M240 27V179M370 27V179" />
    </svg>
  );
}
