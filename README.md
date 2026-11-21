# gasolinera-sistema-distribuido

Sistema distribuido para gasolineras (Unidad 2 de Sistemas Distribuidos) que gestiona la distribución de combustible, surtidores concurrentes con goroutines y mutex, registro y persistencia de transacciones de venta en bases de datos PostgreSQL independientes por cada nivel del sistema.

## Arquitectura

El sistema implementa una arquitectura jerárquica distribuida:

- **Nivel 3 — Empresa (`backend/empresa`):** Servicio centralizado que consolida la información y provee endpoints de gestión. Cuenta con su propia base de datos (`db_empresa`).
- **Nivel 2 — Distribuidores (`backend/distribuidor`):** Tres instancias independientes (Distribuidor 1, 2 y 3), cada una conectada a su propia base de datos PostgreSQL (`db_distribuidor_1`, `db_distribuidor_2`, `db_distribuidor_3`). Cada distribuidor simula la venta concurrente de combustible a través de goroutines (`surtidor`) y sincroniza las transacciones de manera periódica.
- **Interfaces Web (`frontend/`):**
  - `distribuidor-ui`: Panel de monitoreo en tiempo real del estado de los distribuidores, ventas recientes y métricas globales.
  - `empresa-ui`: Interfaz administrativa de la empresa.
  - `surtidor-ui`: Interfaz para pruebas individuales de surtidores.

## Stack Tecnológico

- **Backend:** Go 1.25 (Gorilla Mux, `lib/pq`, `rs/cors`).
- **Frontend:** React 19, Axios.
- **Bases de Datos:** PostgreSQL 15 Alpine (múltiples instancias independientes con esquemas en `db/`).
- **Infraestructura:** Docker y Docker Compose (`docker-compose.yml`).

## Configuración y Ejecución

### 1. Variables de entorno

Crea el archivo `.env` a partir de la plantilla:

```bash
cp .env.example .env
```

Modifica los valores requeridos en `.env` (en particular `POSTGRES_PASSWORD`).

### 2. Levantar el sistema completo

Para construir y levantar todos los contenedores:

```bash
docker-compose up --build
```

### 3. Levantar un distribuidor individual

Si deseas probar únicamente el Distribuidor 1 con su base de datos y su interfaz web:

```bash
docker-compose up -d --no-deps db_distribuidor1 distribuidor1 distribuidor1-ui
```

## Puertos y Servicios

| Servicio | Backend (Host) | Frontend UI (Host) | Base de Datos (Host) |
|---|---|---|---|
| Empresa | `http://localhost:8081` | `http://localhost:3001` | `localhost:5435` (`db_empresa`) |
| Distribuidor 1 | `http://localhost:8080` | `http://localhost:3002` | Red interna (`db_distribuidor_1`) |
| Distribuidor 2 | `http://localhost:8083` | `http://localhost:3003` | Red interna (`db_distribuidor_2`) |
| Distribuidor 3 | `http://localhost:8084` | `http://localhost:3004` | Red interna (`db_distribuidor_3`) |

## Endpoints del Distribuidor

Cada distribuidor expone los siguientes endpoints HTTP (ejemplo para Distribuidor 1 en `:8080`):

- `GET /status`: Estado operativo del distribuidor y conteo de ventas.
- `GET /ventas/recientes?limit=20`: Lista de las últimas ventas realizadas por los surtidores.
- `GET /stats`: Estadísticas de facturación, ventas del día, factor de utilidad y surtidores activos.

## Pruebas y Verificación

- **Validar configuración Docker Compose:**
  ```bash
  docker compose config
  ```
- **Compilar backend con Docker:**
  ```bash
  docker build -t distribuidor backend/distribuidor
  docker build -t empresa backend/empresa
  ```
- **Tests de Frontend:**
  ```bash
  # Con Docker (recomendado, sin requerir Node/npm en el host):
  docker run --rm -v $(pwd)/frontend/distribuidor-ui:/app -w /app node:18-alpine sh -c "npm ci && CI=true npm test -- --watchAll=false"

  # O en el host (requiere npm install previo):
  cd frontend/distribuidor-ui && npm install && CI=true npm test -- --watchAll=false
  ```
