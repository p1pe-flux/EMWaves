import { dielectricLayersGuide } from '../content/guides';
import { DEFAULT_DIELECTRIC_LAYERS, solveDielectricLayers } from '../domain/dielectricLayers';
import { useI18n } from '../i18n';
import { complexTex, texNumber } from '../math/format';
import { DielectricLayerConcept } from './DielectricLayerConcept';
import { DielectricLayerConstruction } from './DielectricLayerConstruction';
import { Formula } from './Formula';

const example = solveDielectricLayers(DEFAULT_DIELECTRIC_LAYERS);
const reflectance = example.reflection.re ** 2 + example.reflection.im ** 2;

export function DielectricLayersGuideContent() {
  const { t } = useI18n();
  return <div className="ss-guide dielectric-guide">
    <div className="ss-guide__article">
      <p className="ss-guide__lead">{t(
        'A plane wave in air strikes two parallel, lossless dielectric layers at normal incidence. Part of the wave reflects at the entrance. Other reflections return from the two interfaces farther to the right. How much of the incident power returns to the air on the left?',
        'Una onda plana que viaja por el aire incide perpendicularmente sobre dos capas dieléctricas planas, paralelas y sin pérdidas. Una parte de la onda se refleja en la entrada. A ella se suman las reflexiones que vuelven de las otras dos interfaces. ¿Qué fracción de la potencia incidente regresa al aire del lado izquierdo?',
      )}</p>

      <DielectricLayerConcept />

      <p>{t('We number the media from left to right. The air on both sides has wave impedance ', 'Numeramos los medios de izquierda a derecha. El aire a ambos lados tiene impedancia de onda ')}
        <Formula tex="\eta_1=\eta_4=\eta_0" />{t('. Each layer ', '. Cada capa ')}
        <Formula tex="k" />{t(' has its own wave impedance ', ' tiene su propia impedancia de onda ')}
        <Formula tex="\eta_k" />{t(', phase constant ', ', constante de fase ')}
        <Formula tex="\beta_k" />{t(' and wavelength ', ' y longitud de onda ')}
        <Formula tex="\lambda_k" />{t('. Its thickness ', '. Su espesor ')}
        <Formula tex="d_k" />{t(' gives a phase shift of ', ' produce un desfase de ')}
        <Formula tex="\beta_k d_k" />{t(' in one pass.', ' en una pasada.')}</p>

      <h2>{t('From the fields to the Smith chart', 'De los campos al diagrama de Smith')}</h2>
      <p>{t('At a given plane in layer ', 'En un plano de la capa ')}<Formula tex="k" />
        {t(', let ', ', llamamos ')}<Formula tex="E_k^+" />{t(' and ', ' y ')}<Formula tex="E_k^-" />
        {t(' be the electric field phasors of the waves traveling to the right and left, respectively. Reversing the propagation direction reverses the sign of the magnetic field for the same electric field. The total tangential fields are',
          ' a los fasores del campo eléctrico de las ondas que viajan hacia la derecha y hacia la izquierda, respectivamente. Para un mismo campo eléctrico, al invertir el sentido de propagación cambia el signo del campo magnético. Las componentes tangenciales de los campos totales son')}</p>
      <Formula display tex="E=E_k^++E_k^-,\qquad H=\frac{E_k^+-E_k^-}{\eta_k}" />
      <p>{t('The ratio ', 'El cociente ')}<Formula tex="Z=E/H" />
        {t(' is the impedance looking to the right from that plane. Dividing both fields by ', ' es la impedancia vista hacia la derecha desde ese plano. Al dividir ambos campos por ')}
        <Formula tex="E_k^+" />{t(' introduces the local reflection coefficient ', ' aparece el coeficiente de reflexión local ')}
        <Formula tex="\Gamma_k=E_k^-/E_k^+" />.</p>
      <Formula display tex="z_k=\frac{Z}{\eta_k}=\frac{1+\Gamma_k}{1-\Gamma_k},\qquad \Gamma_k=\frac{z_k-1}{z_k+1}" />
      <p>{t('This is the same relation we use for a transmission line. The Smith chart gives us ', 'Es la misma relación que usamos en una línea de transmisión. El diagrama de Smith nos permite leer ')}
        <Formula tex="z_k" />{t(' and ', ' y ')}<Formula tex="\Gamma_k" />
        {t(' at the same point. To recover the impedance in ohms, multiply ', ' en un mismo punto. Para recuperar la impedancia en ohmios, multiplicamos ')}
        <Formula tex="z_k" />{t(' by the wave impedance of that medium.', ' por la impedancia de onda de ese medio.')}</p>

      <h2>{t('Why we start at the exit', 'Por qué empezamos por la salida')}</h2>
      <p>{t(
        'The air to the right of layer 3 extends to infinity. Only the transmitted wave travels there, so we know the ratio of the fields at the exit. The tangential fields are continuous across the boundary, and layer 3 therefore sees ',
        'El aire a la derecha de la capa 3 se extiende hasta el infinito. Allí solo viaja la onda transmitida, de modo que conocemos el cociente de los campos en la salida. Como los campos tangenciales son continuos en la interfaz, la capa 3 ve una impedancia ',
      )}<Formula tex="Z=\eta_0" />{t(' at its right face, denoted by ', ' en su cara derecha, que indicamos con el subíndice ')}<Formula tex="R" />.</p>
      <Formula display tex="z_{3,R}=\frac{\eta_0}{\eta_3},\qquad \Gamma_{3,R}=\frac{\eta_0-\eta_3}{\eta_0+\eta_3}" />
      <p>{t('We can now work back toward the entrance. In each layer we measure the distance ', 'Desde la salida podemos reconstruir la reflexión en la entrada. En cada capa medimos la distancia ')}
        <Formula tex="s" />{t(' to the left from its right face. With the phasor convention ', ' desde su cara derecha hacia la izquierda. Con la convención fasorial ')}
        <Formula tex="e^{\iu\omega t}" />{t(', the two waves acquire opposite phases over that distance.', ', las dos ondas acumulan fases opuestas en ese recorrido.')}</p>
      <Formula display tex="E_k^+(s)=E_{k,R}^+e^{\iu\beta_k s},\qquad E_k^-(s)=E_{k,R}^-e^{-\iu\beta_k s}" />
      <p>{t('Taking the ratio doubles the phase shift. Within a lossless layer, the point rotates clockwise at constant radius on the Smith chart.', 'Al tomar el cociente, el desfase se duplica. Dentro de una capa sin pérdidas, el punto gira en sentido horario con radio constante en el diagrama de Smith.')}</p>
      <Formula display tex="\Gamma_k(s)=\Gamma_{k,R}\,e^{-\iu 2\beta_k s},\qquad 0\leq s\leq d_k" />
      <p>{t('Since ', 'Como ')}<Formula tex="\beta_k\lambda_k=2\pi" />
        {t(', moving the reading plane by ', ', al desplazar el plano de lectura una distancia ')}
        <Formula tex="\lambda_k/2" />{t(' rotates the point through ', ' el punto gira ')}
        <Formula tex="2\pi" />{t(' radians. One full turn brings us back to the same impedance.', ' radianes. Al completar esa vuelta recuperamos la misma impedancia.')}</p>

      <h2>{t('Changing reference at the interface', 'El cambio de referencia en la interfaz')}</h2>
      <p>{t('After traversing layer 3, we reach the interface between the layers. We use ', 'Al terminar de recorrer la capa 3 llegamos a la interfaz entre las dos capas. Usamos ')}
        <Formula tex="\eta_3" />{t(' to recover the impedance that layer 2 sees looking into layer 3 and the air beyond it.', ' para recuperar la impedancia que ve la capa 2 al mirar hacia la capa 3 y el aire que hay detrás.')}</p>
      <Formula display tex="Z_{23}=\eta_3\,\frac{1+\Gamma_3(d_3)}{1-\Gamma_3(d_3)}" />
      <p>{t('At this interface the reading plane stays fixed. The same ', 'En esta interfaz mantenemos fijo el plano de lectura. El mismo cociente ')}
        <Formula tex="E/H" />{t(' holds on both sides, but the wave impedance used to normalize it changes from ', ' vale a ambos lados, pero la impedancia de onda que usamos para normalizarlo pasa de ')}
        <Formula tex="\eta_3" />{t(' to ', ' a ')}<Formula tex="\eta_2" />.
        {t(' Each point along the dashed path in the animation shows the same impedance normalized to a different reference.', ' Cada punto del trazo discontinuo de la animación representa la misma impedancia normalizada con una referencia distinta.')}</p>
      <Formula display tex="z_{2,R}=\frac{Z_{23}}{\eta_2},\qquad \Gamma_{2,R}=\frac{Z_{23}-\eta_2}{Z_{23}+\eta_2}" />
      <p>{t('We traverse layer 2 in the same way. At its left face we recover the input impedance of both layers and finally use air as the reference to obtain the reflection seen by the incident wave.', 'Recorremos la capa 2 del mismo modo. En su cara izquierda recuperamos la impedancia de entrada de las dos capas y, por último, tomamos el aire como referencia para obtener la reflexión que ve la onda incidente.')}</p>
      <Formula display tex="Z_{\rm in}=\eta_2\,\frac{1+\Gamma_2(d_2)}{1-\Gamma_2(d_2)}" />
      <Formula display tex="\Gamma_{\rm in}=\frac{E_1^-}{E_1^+}=\frac{Z_{\rm in}-\eta_0}{Z_{\rm in}+\eta_0}" />

      <h2>{t('A worked example on the Smith chart', 'Ejemplo resuelto en el diagrama de Smith')}</h2>
      <p>{t('We use the initial values from the laboratory. Each thickness is expressed in wavelengths of its own medium.', 'Usamos los valores iniciales del laboratorio. Expresamos cada espesor en longitudes de onda del medio correspondiente.')}</p>
      <Formula display tex="\eta_2=\frac{\eta_0}{2},\qquad d_2=\frac{\lambda_2}{8}" />
      <Formula display tex="\eta_3=2\eta_0,\qquad d_3=\frac{3\lambda_3}{4}" />
      <p>{t('Select Next to follow the reading plane. Watch the point on the Smith chart when the plane stops at the interface. Which quantity stays the same as the reference changes?', 'Avanzá con Siguiente y seguí el plano de lectura. Cuando se detenga en la interfaz, observá el punto en el diagrama de Smith. ¿Qué magnitud se mantiene al cambiar de referencia?')}</p>
    </div>

    <DielectricLayerConstruction solution={example} />

    <div className="ss-guide__article">
      <h2>{t('Checking the two rotations', 'Comprobación de los dos giros')}</h2>
      <p>{t('At the exit, ', 'En la salida, ')}<Formula tex="z_{3,R}=1/2" />{t(' gives ', ' da ')}<Formula tex="\Gamma_{3,R}=-1/3" />.
        {t(' The rotation through layer 3 is ', ' El giro al recorrer la capa 3 es de ')}<Formula tex="2\beta_3d_3=3\pi" />
        {t('. After one and a half turns the point lies on the opposite side of the chart.', '. Después de una vuelta y media, el punto queda al otro lado del centro del diagrama.')}</p>
      <Formula display tex="\Gamma_3(d_3)=\frac13,\qquad Z_{23}=2\eta_3=4\eta_0" />
      <p>{t('At the interface we keep ', 'En la interfaz conservamos ')}<Formula tex="Z_{23}=4\eta_0" />
        {t('. With the reference now set to ', '. Al tomar como referencia ')}<Formula tex="\eta_2=\eta_0/2" />
        {t(', the normalized impedance changes from 2 to 8. The point moves along the real axis while the reading plane stays at the interface.', ', la impedancia normalizada pasa de 2 a 8. El punto se desplaza sobre el eje real mientras el plano de lectura permanece en la interfaz.')}</p>
      <Formula display tex="\Gamma_{2,R}=\frac{8-1}{8+1}=\frac79" />
      <p>{t('In layer 2 the rotation is ', 'En la capa 2 el giro es de ')}<Formula tex="2\beta_2d_2=\pi/2" />
        {t('. A quarter turn clockwise takes the point to the negative imaginary axis.', '. Un cuarto de vuelta en sentido horario lleva el punto al semieje imaginario negativo.')}</p>
      <Formula display tex="\Gamma_2(d_2)=\frac79 e^{-\iu\pi/2}=-\iu\frac79" />
      <Formula display tex="\frac{Z_{\rm in}}{\eta_0}=\frac12\,\frac{1-\iu\,7/9}{1+\iu\,7/9}=\frac{16-\iu\,63}{130}" />

      <h2>{t('How much power is reflected?', '¿Cuánta potencia se refleja?')}</h2>
      <p>{t('The last rotation still uses ', 'El último giro todavía usa ')}<Formula tex="\eta_2" />
        {t(' as its reference. To compare the reflected field with the incident field in air, we normalize the input impedance to ', ' como referencia. Para comparar el campo reflejado con el incidente en el aire, normalizamos la impedancia de entrada respecto de ')}
        <Formula tex="\eta_0" />.</p>
      <Formula display tex={'\\Gamma_{\\rm in}\\approx ' + complexTex(example.reflection, 5)} />
      <p>{t('In air the time-averaged power density of each traveling wave is proportional to the squared magnitude of its electric field. The same proportionality factor cancels in the ratio.', 'En el aire, la densidad de potencia media de cada onda viajera es proporcional al cuadrado del módulo de su campo eléctrico. Al dividir la potencia reflejada por la incidente, el factor de proporcionalidad se cancela.')}</p>
      <Formula display tex={'\\mathcal{R}=\\frac{|E_1^-|^2}{|E_1^+|^2}=|\\Gamma_{\\rm in}|^2\\approx ' + texNumber(100 * reflectance, 2) + '\\,\\%'} />
      <p>{t('The layers absorb no power, so the remaining ', 'Las capas no absorben potencia, por lo que el ')}
        <Formula tex={texNumber(100 * (1 - reflectance), 2) + '\\,\\%'} />{t(' reaches the air on the right.', ' restante llega al aire de la derecha.')}</p>
      <p>{t('In the laboratory, change ', 'En el laboratorio, cambiá ')}<Formula tex="d_3" />{t(' from ', ' de ')}
        <Formula tex="3\lambda_3/4" />{t(' to ', ' a ')}<Formula tex="\lambda_3/4" />
        {t('. The first rotation is now one full turn shorter. Check that the input reflection is unchanged.', '. El primer giro se acorta una vuelta completa. Comprobá que el coeficiente de reflexión en la entrada sigue siendo el mismo.')}</p>
      <a className="guide-link guide-link--primary ss-guide__lab-link" href={dielectricLayersGuide.labHref}>
        {t('Open the two-layer laboratory', 'Abrir el laboratorio de dos capas')} <span aria-hidden="true">→</span>
      </a>
    </div>
  </div>;
}
