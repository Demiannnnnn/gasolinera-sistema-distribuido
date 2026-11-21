# --- Builder ---
# Usar una versión de Go compatible con tu go.mod
FROM golang:1.25-alpine AS builder

WORKDIR /app

# Descargar paquetes repositorio git
# Es necesario para 'go mod download'
RUN apk --no-cache add git

# Se define primero para que no vuelva a descargar dependencias si no hay cambios
# Archivos de módulos de Go
COPY go.mod go.sum ./

# Dependencias
RUN go mod download

# Código fuente del backend
COPY . .

# Compilar para Alpine
RUN CGO_ENABLED=0 GOOS=linux go build -o /app/main main.go


# --- Runner ---
FROM alpine:latest

# Usuario no-root
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

WORKDIR /app

# Copia el binario compilado desde builder
COPY --from=builder /app/main .

# Permisos de ejecución al binario (y asignar propietario correcto)
RUN chmod +x /app/main && \
    chown appuser:appgroup /app/main

# Todo está configurado, se cambia el usuario no-root
USER appuser

EXPOSE 8081

CMD ["/app/main"]

