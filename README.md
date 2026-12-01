# Equilibria — sitio institucional

Sitio React + Vite con React Router. Los sitios Beauty y Wellness son aplicaciones independientes.

## Desarrollo

Requisitos: Node.js 22.x (22.12 o superior) y npm.

```sh
npm ci
npm run dev
```

## Compilación de producción

```sh
npm ci
npm run build
npm run preview
```

Vite genera `dist/`, incluidos los recursos de `public/`. No se publica el código fuente ni se necesita un proceso Node.js permanente para servir esta aplicación estática.

## Hostinger — despliegue desde GitHub

Crear o configurar el sitio como **Node.js Web App**, no como Custom PHP/HTML con despliegue Git/Composer.

| Parámetro | Valor |
|---|---|
| Repositorio | Drakeneess/Equilibria |
| Rama | main |
| Framework | Vite (React) |
| Node.js | 22.x (22.12+) |
| Package manager | npm |
| Root directory | ./ |
| Build script | npm run build |
| Output directory | dist |
| Start command | No requerido para salida estática |

Hostinger debe instalar las dependencias y ejecutar Vite antes de publicar. Un log que solo contenga Composer y Publishing no verifica la compilación de React.

Si se usa un alojamiento PHP/HTML tradicional, ejecutar primero la compilación y subir **el contenido de dist/** (incluidos los archivos ocultos) al directorio público del sitio. No copiar `src/`, `node_modules/` ni el repositorio sin compilar.

## Rutas SPA

`public/.htaccess` se copia a `dist/.htaccess` durante la compilación. En LiteSpeed/Apache permite abrir directamente las rutas /legal, /privacidad, /terminos y /eventos/:slug, manteniendo intactos los archivos y directorios existentes. Si Hostinger genera automáticamente su propio .htaccess, verificar que incluya el fallback SPA y conservar sus reglas administradas.

`vercel.json` se conserva para mantener la compatibilidad con Vercel durante la transición.

## Verificación antes de completar la migración

- Confirmar instalación de dependencias, compilación y publicación exitosas.
- Verificar el dominio principal y www, HTTPS y archivos estáticos.
- Abrir /legal, /privacidad y /terminos directamente y recargar.
- Comprobar las rutas de eventos y los elementos estacionales.
- Mantener el despliegue anterior de Vercel hasta confirmar que Hostinger funciona y los DNS se han actualizado. No modificar registros de correo ni subdominios Beauty/Wellness.
