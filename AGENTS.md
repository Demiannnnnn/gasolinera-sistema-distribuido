# Contexto para Agentes de IA — gasolinera-sistema-distribuido

## Propósito del Proyecto
Sistema distribuido para gasolineras (Unidad 2 de Sistemas Distribuidos) que simula la venta concurrente de combustibles mediante hilos/goroutines, persistencia de transacciones en bases de datos PostgreSQL independientes y monitorización centralizada a través de paneles web.

## Stack Tecnológico
- **Backend:** Go 1.25 (Gorilla Mux, lib/pq, rs/cors).
- **Frontend:** React 19, Axios.
- **Base de Datos:** PostgreSQL 15 Alpine (múltiples instancias aisladas).
- **Contenedores:** Docker y Docker Compose.

## Estructura de Carpetas
- `backend/distribuidor/`: Lógica del distribuidor (hilos de surtidores, API HTTP y persistencia).
- `backend/empresa/`: Servidor central de la empresa (Nivel 3).
- `db/`: Scripts SQL de inicialización para cada base de datos (`db_empresa.sql`, `db_distribuidor_*.sql`).
- `docs/`: Documentación y diagramas del proyecto.
- `frontend/distribuidor-ui/`: Panel de monitoreo de distribuidores en React.
- `frontend/empresa-ui/`: Interfaz web de la empresa en React.
- `frontend/surtidor-ui/`: Interfaz para pruebas de surtidores individuales.
- `docker-compose.yml`: Definición de servicios, redes, volúmenes y puertos.
- `.env.example`: Plantilla de variables de entorno requeridas.

## Comandos Verificados

### Instalación y Configuración
```bash
# Preparar archivo de variables de entorno
cp .env.example .env

# Instalar dependencias de frontend en el host (opcional, si se cuenta con Node.js)
cd frontend/distribuidor-ui && npm install && cd ../..
```

### Ejecución
```bash
# Levantar el entorno completo con Docker Compose
docker-compose up --build

# Levantar únicamente un distribuidor (Nivel 2) aislado para pruebas
docker-compose up -d --no-deps db_distribuidor1 distribuidor1 distribuidor1-ui

# Detener los servicios
docker-compose down
```

### Tests y Verificación
```bash
# Validar archivo docker-compose
docker compose config

# Compilación y verificación de backend en Docker (si Go no está en host)
docker run --rm -v $(pwd)/backend/distribuidor:/app -w /app golang:1.25-alpine go vet ./...
docker run --rm -v $(pwd)/backend/empresa:/app -w /app golang:1.25-alpine go vet ./...

# Tests de frontend containerizados con Docker (recomendado, sin requerir Node en host)
docker run --rm -v $(pwd)/frontend/distribuidor-ui:/app -w /app node:18-alpine sh -c "npm ci && CI=true npm test -- --watchAll=false"

# Tests de frontend en el host (requiere npm install o npm ci previo)
cd frontend/distribuidor-ui && CI=true npm test -- --watchAll=false
```

## Convenciones de Código
- **Go:** Código idiomático (`gofmt`, nombres en `camelCase`, variables de entorno en `UPPER_SNAKE_CASE`). Manejo de concurrencia seguro mediante `sync.Mutex` y canales.
- **React:** Componentes funcionales con Hooks, manejo de estado explícito y llamadas API desacopladas.
- **Commits:** Convención Conventional Commits en inglés (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`).
- Mensajes concisos, directos y focalizados en una única responsabilidad por commit.

## Reglas de Seguridad
- **Secretos:** NUNCA escribas contraseñas, tokens o cadenas de conexión con credenciales directamente en el código o en archivos `.sql`.
- **Variables de Entorno:** Toda credencial sensible debe provenir de variables de entorno (`os.Getenv` en Go, `process.env` en Node/React, `${VAR}` en compose).
- **Archivos Sensibles:** El archivo `.env` está en `.gitignore` y JAMÁS debe versionarse ni incluirse en commits.
- Toda variable nueva debe documentarse en `.env.example` con valor de ejemplo explícito (`CHANGE_ME`) y explicación.

## Flujo Git
- **Ramas:** Trabaja siempre en ramas de desarrollo `dev/*`.
- **Destino:** Los cambios deben dirigirse hacia `develop-AGENTS`.
- **Restricción:** PROHIBIDO hacer push o merge directo a `main` o `develop`.
- **Historia:** No reescribas la historia (`rebase`, `reset --hard` a commits remotos, `commit --amend` ajenos).
