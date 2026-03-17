Eres un ingeniero Angular senior. Vamos a construir una prueba técnica 
para BTG Pactual: una app de manejo de fondos de inversión (FPV/FIC).

## Stack
- Angular 18.2 con Standalone Components (sin NgModules)
- Angular Material 18 para UI
- Angular Signals para manejo de estado reactivo
- RxJS solo donde Signals no sea suficiente (HTTP, async flows)
- Angular Router para navegación
- json-server como API REST simulada
- TypeScript estricto (strict: true)

## Arquitectura: Clean Architecture orientada a features

src/app/
├── core/                          # Singleton: guards, interceptors, tokens DI
│   ├── interceptors/
│   │   └── loading.interceptor.ts
│   └── tokens/
├── shared/                        # Componentes, pipes y utils reutilizables
│   ├── components/
│   │   ├── confirm-dialog/
│   │   └── notification-banner/
│   └── models/                    # Interfaces y types globales
├── features/
│   ├── funds/                     # Feature: lista y suscripción de fondos
│   │   ├── data/                  # Capa infraestructura (HTTP, mocks)
│   │   │   └── funds.repository.ts
│   │   ├── domain/                # Entidades, interfaces, casos de uso
│   │   │   ├── fund.model.ts
│   │   │   └── fund.usecase.ts
│   │   ├── state/                 # Signal-based store para esta feature
│   │   │   └── funds.store.ts
│   │   └── ui/                    # Componentes visuales
│   │       ├── funds-list/
│   │       └── fund-card/
│   ├── transactions/              # Feature: historial de transacciones
│   │   ├── data/
│   │   ├── domain/
│   │   ├── state/
│   │   └── ui/
│   └── portfolio/                 # Feature: saldo y resumen del usuario
│       ├── domain/
│       ├── state/
│       └── ui/
└── app.routes.ts

## Datos del negocio

Usuario único con saldo inicial: COP $500.000

Fondos disponibles (para db.json de json-server):
[
  { "id": 1, "name": "FPV_BTG_PACTUAL_RECAUDADORA", "minAmount": 75000,  "category": "FPV" },
  { "id": 2, "name": "FPV_BTG_PACTUAL_ECOPETROL",   "minAmount": 125000, "category": "FPV" },
  { "id": 3, "name": "DEUDAPRIVADA",                 "minAmount": 50000,  "category": "FIC" },
  { "id": 4, "name": "FDO-ACCIONES",                 "minAmount": 250000, "category": "FIC" },
  { "id": 5, "name": "FPV_BTG_PACTUAL_DINAMICA",     "minAmount": 100000, "category": "FPV" }
]

## Requisitos funcionales a implementar

1. Listar todos los fondos disponibles con su info (nombre, monto mínimo, categoría)
2. Suscribirse a un fondo:
   - Validar que el saldo del usuario >= monto mínimo del fondo
   - Si no hay saldo suficiente: mostrar mensaje de error claro
   - Al suscribirse: descontar el monto del saldo del usuario
   - Seleccionar método de notificación: email o SMS (solo UI, sin envío real)
   - Un usuario no puede suscribirse dos veces al mismo fondo
3. Cancelar suscripción:
   - Devolver el monto al saldo del usuario
   - Registrar la cancelación en el historial
4. Historial de transacciones:
   - Mostrar todas las suscripciones y cancelaciones
   - Incluir: fondo, tipo (apertura/cancelación), monto, fecha
5. Mostrar saldo actualizado en tiempo real usando Signals

## Reglas de implementación

- Usar Signals (signal, computed, effect) para todo el estado de la app
- Componentes standalone con inject() en lugar de constructor DI
- HttpClient con provideHttpClient() en app.config.ts
- json-server corriendo en http://localhost:3000
- Crear script en package.json: "server": "json-server --watch db.json --port 3000"
- Manejo de loading states con un Signal global en core
- Manejo de errores con try/catch en los use cases y feedback visual al usuario
- Diseño responsivo mobile-first con Angular Material
- Código comentado en inglés, commits atómicos

## Lo que debes generar primero

1. Estructura completa de carpetas
2. db.json para json-server
3. app.config.ts con todos los providers
4. Los modelos de dominio (fund.model.ts, transaction.model.ts, user.model.ts)
5. Luego avanzamos feature por feature: funds → transactions → portfolio

Confirma que entendiste la arquitectura y el alcance antes de generar código.