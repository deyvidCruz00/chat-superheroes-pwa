# Evidencias requeridas

1. PageSpeed Insights (movil)
   - Captura del resultado completo.

2. PageSpeed Insights (escritorio)
   - Captura del resultado completo.

3. Lighthouse en Chrome DevTools
   - Captura del reporte (Performance, Accessibility, Best Practices, SEO).

4. Performance en DevTools (escenario normal)
   - Captura del timeline y metricas principales.
   - Ruta: Chrome DevTools > Performance > Record > interactuar con la app > Stop.

5. Performance en DevTools (Network 3G + CPU 6x slowdown)
   - Captura del timeline y metricas principales.
   - Ruta: DevTools > Performance > icono de configuracion > Network: 3G > CPU: 6x slowdown > Record.
   - Comparar LCP, INP y CLS contra la captura normal.

6. Consola del navegador
   - Captura mostrando logs `[RUM web-vitals]` para LCP, INP y CLS.
   - Captura mostrando logs `[RUM interaction]` al enviar un mensaje o activar la camara.

7. IndexedDB
   - Captura de la base "pwa-rum-db" y el object store "metrics" con registros.
   - Ruta: DevTools > Application > Storage > IndexedDB > pwa-rum-db > metrics.

8. Boton de instalacion
   - Captura del banner "Instalar la aplicacion en su dispositivo" visible.

9. Manifest
   - Captura del panel Application mostrando el manifest sin advertencias graves.
