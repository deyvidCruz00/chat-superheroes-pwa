# Taller - Auditorias en PWA

## 1. Informacion general
- Nombre del proyecto: Chat de superheroes con GPS y Camara
- Integrantes:
  - ______________________________
  - ______________________________
  - ______________________________
- URL publica de la PWA (HTTPS): ______________________________
- Fecha: 2026-06-02

## 2. Solucion punto por punto (resumen breve)

### Punto 1. Instalar la app en servidor HTTPS
- Solucion: Se desplego la PWA en un hosting con HTTPS (Vercel/Netlify/Firebase/Render/Railway).
- Evidencia (screenshot): URL publica cargando en HTTPS en el navegador.

### Punto 2. Aplicar al menos 3 de los 4 pasos vistos
- Solucion: Se aplicaron 3 herramientas: PageSpeed Insights, Lighthouse y Performance.
- Evidencia (screenshot): capturas de cada reporte.

### Punto 3. Registrar datos iniciales como referencia
- Solucion: Se llenaron las tablas de auditoria inicial con los resultados de los 3 pasos.
- Evidencia (screenshot): tabla de auditoria inicial completa en este informe.

### Punto 4. Performance con 3G + CPU 6x
- Solucion: En DevTools > Performance se configuro Network 3G y CPU 6x slowdown, se reejecuto la prueba y se comparo CWV.
- Evidencia (screenshot): antes y despues del Performance (normal vs 3G+CPU6x).

### Punto 5. Ajustes segun Core Web Vitals
- Solucion: Se corrigieron causas de CLS/INP/LCP y se optimizo la carga inicial con `preconnect`, `display=swap`, `preload` del avatar inicial, scripts con `defer`, IDs unicos en botones y espacio reservado para la vista previa de camara.
- Evidencia (screenshot): comparativo de Lighthouse/Performance antes y despues.
- Fragmento de codigo (HTML + CSS):
```html
<link rel="preload" as="image" href="img/avatars/spiderman.jpg">
<img data-user="spiderman" src="img/avatars/spiderman.jpg" class="seleccion-avatar" width="150" height="150">
<video id="camera-preview" class="camera-preview oculto" autoplay muted playsinline></video>
```
```css
.seleccion-avatar { width: 150px; height: 150px; }
.avatar { min-height: 60px; }
.camera-preview { width: 100%; max-height: 220px; object-fit: cover; }
```

### Punto 6. Incorporar web-vitals y capturar RUM
- Solucion: Se instalo `web-vitals@5.3.0` y se carga la build `web-vitals.attribution.iife.js`. Se registran LCP, INP y CLS en consola e IndexedDB (`pwa-rum-db` / `metrics`) junto con eventos de interaccion al enviar mensajes y activar la camara.
- Evidencia (screenshot): consola con logs de web-vitals y Application > IndexedDB con registros.
- Fragmento de codigo (web-vitals + IndexedDB):
```javascript
function reportWebVital(metric) {
  var payload = buildMetricPayload(metric);
  console.log('[RUM web-vitals]', payload);
  saveRumMetric(payload);
}

var reportOptions = { reportAllChanges: true };
window.webVitals.onLCP(reportWebVital, reportOptions);
window.webVitals.onINP(reportWebVital, reportOptions);
window.webVitals.onCLS(reportWebVital, reportOptions);
```

## 3. Herramientas aplicadas
- PageSpeed Insights
- Lighthouse en Chrome DevTools
- Performance en DevTools

## 4. Auditoria inicial (referencia)
| Herramienta | Dispositivo | Performance | Accessibility | Best Practices | SEO | LCP | INP | CLS | Observaciones |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| PageSpeed Insights | Movil |  |  |  |  |  |  |  |  |
| PageSpeed Insights | Escritorio |  |  |  |  |  |  |  |  |
| Lighthouse | Movil |  |  |  |  |  |  |  |  |
| Lighthouse | Escritorio |  |  |  |  |  |  |  |  |
| Performance | Movil |  |  |  |  |  |  |  |  |

## 5. Prueba normal vs 3G + CPU 6x slowdown
| Escenario | LCP | INP | CLS | Observaciones | Evidencia |
| --- | --- | --- | --- | --- | --- |
| Normal |  |  |  |  | (pegar captura) |
| Network 3G + CPU 6x |  |  |  |  | (pegar captura) |

Impacto observado en LCP, INP y CLS:


## 6. Ajustes realizados en el codigo (resumen breve)
- Dimensiones fijas en imagenes clave, reserva de espacio para avatares y vista previa de camara.
- Optimizacion de carga inicial: `preconnect`, fuentes con `display=swap`, `preload` del avatar inicial y scripts con `defer`.
- Correccion de IDs duplicados en los botones flotantes del modal para mejorar accesibilidad y evitar conflictos de interaccion.
- Captura de CWV con `web-vitals` y guardado en IndexedDB.
- Captura de eventos RUM de interaccion: `message_submit_started`, `message_rendered`, `camera_activation_started`, `camera_activation_ready` y errores asociados.

## 7. Auditoria despues de los cambios
| Herramienta | Dispositivo | Performance | Accessibility | Best Practices | SEO | LCP | INP | CLS | Observaciones |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| PageSpeed Insights | Movil |  |  |  |  |  |  |  |  |
| PageSpeed Insights | Escritorio |  |  |  |  |  |  |  |  |
| Lighthouse | Movil |  |  |  |  |  |  |  |  |
| Lighthouse | Escritorio |  |  |  |  |  |  |  |  |
| Performance | Movil |  |  |  |  |  |  |  |  |

## 8. Evidencias requeridas (checklist rapido)
- [ ] URL HTTPS funcionando
- [ ] PageSpeed Insights movil
- [ ] PageSpeed Insights escritorio
- [ ] Lighthouse
- [ ] Performance normal
- [ ] Performance con 3G + CPU 6x
- [ ] Consola con logs de web-vitals
- [ ] IndexedDB con registros en pwa-rum-db/metrics
- [ ] Comparativo antes/despues en CWV

## 9. Conclusiones
- Se tomaron metricas iniciales y finales para comparar el impacto de los cambios.
- Se incorporo monitoreo de CWV en tiempo real (RUM) con web-vitals.
- Las mejoras de CLS se reflejan en los reportes antes/despues.
