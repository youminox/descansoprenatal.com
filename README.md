# Descanso Prenatal (`descansoprenatal.com`)

Plataforma editorial en español sobre **descanso en el embarazo, almohadas prenatales, licencias de maternidad y descanso prenatal/postnatal por país, lactancia, parto y cuidados del bebé**, migrada 1:1 desde WordPress a **Next.js App Router (SSG)** optimizada para **Vercel**, Google Search (SEO) y Google AdSense / Amazon Afiliados.

## Características Principales
- **Migración 1:1 de WordPress**: preservación exacta de las 674 URLs publicadas (669 artículos `/{categoria}/{slug}/` + 5 páginas) con `trailingSlash: true`, conservación de fechas originales y descarga/optimización local de las 456 imágenes históricas en `/wp-content/uploads/`.
- **Escalado editorial (Ola 1)**: 480 artículos nuevos en español (360 informativos en silos de `descanso-prenatal`, `embarazo`, `parto`, `postparto`, `lactancia` y `bebe` + 120 comparativas transaccionales en `resenas`, 20 con fotografías reales `.webp < 100 KB`).
- **Herramientas interactivas**: Calculadora de semanas de embarazo / FPP, Calculadora orientativa de descanso prenatal y postnatal por país, y test «Encuentra tu almohada».
- **Monetización limpia**: Google AdSense Auto Ads (`ca-pub-1070738569472471`) + `public/ads.txt`, y enlaces geolocalizados de Amazon Afiliados (`charlielingan-21` en España / `charlielingan-20` en EE. UU. y Latinoamérica).
- **Asistente IA en español**: widget de chat conectado a Supabase (`descansoprenatal-chat`, modelo `gpt-4o-mini`).

## Scripts
- `npm run dev` — Servidor local de desarrollo.
- `npm run build` — Compilación estática de producción.
- `npm run extract` — Extracción del XML de WordPress.
- `npm run validate:plan` — Validación anti-canibalización de `data/seo-plan.json`.
- `npm run validate:articles` — Auditoría editorial de artículos nuevos.
- `npm run verify:urls` — Verificación 1:1 de todas las URLs migradas, sitemaps, imágenes y 301.
