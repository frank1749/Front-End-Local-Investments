# BTG Pactual - Fondos de Inversion (Technical Test - Frank M)

Aplicacion Angular 18 para la gestion de fondos de inversion (FPV/FIC). Permite visualizar fondos disponibles, suscribirse, cancelar suscripciones y consultar el historial de transacciones.

## Stack Tecnologico

- **Angular 18.2** con Standalone Components (sin NgModules)
- **Angular Material 18** para UI
- **Angular Signals** para manejo de estado reactivo
- **Angular Router** con lazy loading por feature
- **json-server 0.17.4** como API REST simulada
- **TypeScript** con strict mode habilitado

## Requisitos previos

- Node.js 18+ y npm 9+
- Angular CLI 18

## Instalacion y ejecucion

```bash
# 1. Clonar el repositorio e instalar dependencias
npm install

# 2. Iniciar el proyecto en http://localhost:4200 con json-server
npm run dev
# API disponible en http://localhost:3000

# 3. Reestablecer base de datos json-server del proyecto
npm run reset-db

```

> El proxy esta configurado para que todas las llamadas /api/* se redirijan a json-server en el puerto 3000.

## Datos del negocio

- **Usuario unico** con saldo inicial: COP 500.000
- **5 fondos** de inversion (FPV y FIC) con montos minimos entre 50.000 y 250.000

## Funcionalidades

1. **Listar fondos**: nombre, monto minimo y categoria
2. **Suscribirse a un fondo**: validacion de saldo, seleccion de notificacion (email/SMS), prevencion de suscripcion doble
3. **Cancelar suscripcion**: devolucion del monto al saldo
4. **Historial de transacciones**: registro de aperturas y cancelaciones
5. **Portafolio**: saldo actualizado en tiempo real y fondos suscritos

## Arquitectura

```
src/app/
  core/                  # Interceptors, services singleton
  shared/                # Componentes reutilizables 
  (confirm-dialog, notification-banner)
  features/
    funds/               # Lista y suscripcion de fondos (data, domain, state, ui)
    transactions/        # Historial de transacciones
    portfolio/           # Saldo y resumen
  app.routes.ts
```

## Scripts disponibles

| Script | Comando | Descripcion |
|--------|---------|-------------|
| start | npm start | Inicia Angular con proxy a json-server |
| server | npm run server | Inicia json-server en puerto 3000 |
| build | npm run build | Build de produccion |
| test | npm test | Ejecuta tests unitarios |
