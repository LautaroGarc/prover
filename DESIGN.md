# Prover — Sistema de Diseño (Impeccable North Star)

## Dirección visual
**Mesa de Abastecimiento Industrial de Precisión** (*Industrial Supply Desk*).
Prover no es un ecommerce de vitrina ni un SaaS genérico de tarjetas con degradados. Es una herramienta operativa donde alguien publica una necesidad concreta y los proveedores con stock real responden, negocian y cierran un acuerdo comercial verificable.

### Principios Impeccable aplicados
- **Superficie mineral neutra, sin paleta crema cliché ni neón IA:** fondo alabastro frío (`#F6F7F5`), superficies de trabajo blanco limpio (`#FFFFFF`), superficies hundidas piedra suave (`#ECEFED`), tinta carbón profundo (`#121716`) y tinta secundaria pizarra (`#46514E`).
- **Un solo acento de acción con autoridad:** Bermellón señal (`#B83814`, hover `#992D0E`) reservado para publicar demandas, enviar ofertas y acciones primarias. Verde bosque (`#146C43`) reservado estrictamente para stock confirmado y acuerdos sellados. Ámbar técnico (`#9A5B00`) para urgencia o stock en tránsito.
- **Cero tarjetas anidadas:** las vistas se estructuran mediante divisiones lineales (`1px solid #D5DDD9`), planos tonales y tablas limpias, nunca bordes dentro de bordes.
- **Tipografía con carácter técnico y lectura veloz:**
  - Títulos: **Bricolage Grotesque** (peso 600–700, tracking controlado).
  - Interfaz y cuerpo: **IBM Plex Sans** (peso 400–600, lectura clara en 15–16px).
  - Datos numéricos, precios, códigos de acuerdo y stock: **IBM Plex Mono** con `tabular-nums`.
- **Jerarquía real sin adornos vacíos:** sin puntos pulsantes, sin kickers en mayúsculas sobre títulos, sin degradados en texto, sin sombras duras artificiales, sin copy inflado.

## Principios Ponytail aplicados (Ingeniería sin sobreingeniería)
1. **Cero dependencias npm agregadas:** puro Next.js 16.5 (App Router + Cache Components), React 19, Tailwind CSS 4 y APIs estándar de Node y del navegador (`fs/promises`, `crypto.randomUUID`, `Intl.NumberFormat`, `window.print`).
2. **Persistencia real y transparente:** archivo JSON local en `.prover-data/store.json` servido por Route Handlers estándar. Funciona en frío sin configurar bases de datos y persiste entre recargas y pestañas.
3. **Componentes mínimos y componibles:** un set acotado de íconos SVG inline, formularios HTML nativos con validación estándar y vistas enfocadas en el flujo real: Pedido → Difusión → Cotización con stock → Chat y contraoferta → Acuerdo sellado y entrega.

## Tokens
- `--surface-canvas`: `#F6F7F5`
- `--surface-card`: `#FFFFFF`
- `--surface-muted`: `#ECEFED`
- `--border-subtle`: `#D5DDD9`
- `--border-strong`: `#B3C0BA`
- `--ink-primary`: `#121716`
- `--ink-secondary`: `#46514E`
- `--accent-primary`: `#B83814`
- `--accent-primary-hover`: `#992D0E`
- `--status-stock`: `#146C43`
- `--status-stock-bg`: `#E6F4EC`
- `--status-urgent`: `#9A5B00`
- `--status-urgent-bg`: `#FEF3DC`
- `--radius-sm`: `6px`
- `--radius-md`: `10px`
