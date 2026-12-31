# Portafolio de Susana Cahuantico

Portafolio hecho con Angular 22, RxJS y Vitest. Se publica en GitHub Pages con GitHub Actions.

## Usarlo en tu computadora

Necesitas Node.js 22 o superior.

```bash
npm install
npm start      # abre http://localhost:4200
npm test       # pruebas unitarias
npm run lint   # reglas de Angular y TypeScript
npm run build  # genera la carpeta dist
```

## Organización

El código está en inglés y los textos de la web, en español.

```
src/app/
  core/       modelos, servicio de datos y funciones puras
  shared/     piezas reutilizables: fondo animado e inclinación 3D
  layout/     cabecera y pie de página
  features/   secciones: hero, project-carousel, career y behind-the-scenes
```

## Cambiar el contenido

Los empleos, proyectos y tecnologías están en `public/data/career.json`. Las imágenes están en `public/screens` y se eligen en el campo `images` de cada proyecto; `isScreenshot` indica si son capturas reales o ilustraciones. El nombre y la presentación están en `src/app/features/hero/hero.html`; la formación y el contacto, en `src/app/layout/footer/footer.html`.

## Dónde están los observables

| Archivo                                                    | Qué hace                                                       | Operadores                                                                            |
| ---------------------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `features/career/career.ts`                                | Carga los datos, filtra al escribir y permite reintentar       | `combineLatest`, `debounceTime`, `distinctUntilChanged`, `switchMap`, `catchError`    |
| `features/project-carousel/project-carousel.ts`            | Une el tiempo, el arrastre y los botones en el giro del anillo | `animationFrames`, `fromEvent`, `switchMap`, `takeUntil`, `pairwise`, `merge`, `scan` |
| `shared/components/aurora-background/aurora-background.ts` | Dibuja el fondo solo cuando está en pantalla                   | `animationFrames`, `switchMap`                                                        |
| `shared/directives/tilt/tilt.ts`                           | Inclina las pantallas hacia el puntero                         | `fromEvent`, `merge`                                                                  |
| `core/services/career.service.ts`                          | Comparte una sola petición                                     | `shareReplay`                                                                         |

Las plantillas se suscriben con `async`, que también cancela la suscripción al salir.

## Publicación

`.github/workflows/deploy.yml` ejecuta ESLint, las pruebas y la compilación en cada pull request y en cada cambio de `master`. Solo publica `master`, y solo si todo pasa. En el repositorio hay que elegir una vez **Settings > Pages > Source > GitHub Actions**.
