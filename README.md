# 📋 Gestor de Reclamos

Este proyecto, denominado **Gestor de Reclamos**, consiste en una aplicación web completa para la **administración integral de reclamos, proyectos, áreas, usuarios y notificaciones**.
Se desarrolló con el objetivo de aplicar conceptos de **ingeniería de software**, tales como arquitectura modular, pruebas automatizadas (E2E y unitarias), autenticación segura, visualización de datos y patrones de diseño modernos.

---

## 📂 Estructura del proyecto

El proyecto está organizado en un **monorepo**, compuesto por dos aplicaciones principales:

- **Frontend**:
  - Desarrollado con **React** y **Vite**.
  - Panel principal (**Dashboard**) con métricas de reclamos, gráficos comparativos y estadísticas de rendimiento.
  - Navegación fluida y diseño responsivo.
  - Integración con API REST mediante **Axios**.
  - Visualización de datos compleja utilizando **Recharts**.

- **Backend**:
  - Implementado en **NestJS (TypeScript)**.
  - **Base de datos MongoDB** gestionada mediante **Mongoose**.
  - Autenticación y autorización con **JWT** y **Passport**.
  - Validación de DTOs con **class-validator**.
  - Módulos implementados:
    - Auth (Autenticación y Roles)
    - Claims (Gestión de Reclamos e Historial)
    - Projects (Proyectos)
    - Areas (Áreas de negocio)
    - Users (Usuarios y Agentes)
    - Notifications (Sistema de notificaciones)
    - Reports (Reportes y Estadísticas)
  - Pruebas unitarias y de extremo a extremo (E2E) con **Jest** y **SuperTest**.

---

## ✨ Características principales

### 🔐 Autenticación y roles

- Registro e inicio de sesión seguro.
- Control de acceso basado en roles (`ADMIN`, `SUPERVISOR`, `AGENT`, `CLIENT`).
- Protección de rutas mediante Guards (`JwtAuthGuard`, `RolesGuard`).

### 📝 Gestión de Reclamos

- Ciclo de vida completo del reclamo (Creación, Asignación, Resolución).
- Historial de cambios y auditoría automática.
- Comentarios internos para agentes y feedback para clientes.
- Clasificación por prioridad, criticidad y tipo.

### 📊 Dashboard y Métricas

- Visualización gráfica de estados de reclamos.
- Comparativas por periodos de tiempo.
- Métricas de desempeño por áreas y clientes.

### 👥 Gestión de Usuarios y Áreas

- Administración de perfiles de usuario.
- Asignación de agentes a áreas específicas.
- Gestión de proyectos vinculados a clientes.

---

## 🚀 Requisitos previos

- **Node.js** (>= 18)
- **Docker Desktop** (para ejecutar MongoDB)
- **Git**

---

## 🛠️ Despliegue e Implementación (Entorno Local)

Para desplegar y ejecutar el sistema completo en tu máquina local:

### 1. Base de Datos (MongoDB)

El backend requiere una instancia de MongoDB configurada como *Replica Set*.

```bash
# Desde la carpeta backend/
docker-compose up -d
```

### 2. Backend (NestJS)

1.  Instala dependencias:
    ```bash
    cd backend
    npm install
    ```
2.  Configura el entorno creando un archivo `.env` en `backend/`:
    ```env
    MONGO_URI=mongodb://localhost:27017/gestor-reclamos
    JWT_SECRET=tu_clave_secreta_super_segura
    PORT=3000
    ```
3.  (Opcional) Carga datos iniciales:
    ```bash
    npm run seed:agent
    npm run seed:client
    ```
4.  Inicia el servidor:
    ```bash
    npm run start:dev
    ```

### 3. Frontend (React + Vite)

1.  Instala dependencias:
    ```bash
    cd frontend
    npm install
    ```
2.  Inicia el servidor de desarrollo:
    ```bash
    npm run dev
    ```
3.  Accede a `http://localhost:5173`.

---

## 🧪 Testing y Calidad

El backend cuenta con una suite robusta de pruebas:

*   **Unitarias**: Validan controladores y servicios (`npm run test`).
*   **E2E (End-to-End)**: Validan flujos completos de negocio (Login -> Crear Reclamo -> Ver Reclamo) (`npm run test:e2e`).

---

## 🔄 Retrospectiva del Proyecto

### Aspectos Positivos
*   **Arquitectura Robusta:** La combinación de tecnologías (NestJS en el backend y React en el frontend) demostró ser muy sólida. Nos permitió construir un sistema rápido y escalable sin complicaciones innecesarias.
*   **Confianza en el Código:** La implementación de pruebas automáticas (E2E) fue un gran acierto. Nos dio la seguridad de que las funcionalidades críticas, como el registro de usuarios o la creación de reclamos, seguían funcionando perfectamente tras cada actualización.
*   **Valor Visual Inmediato:** Logramos transformar datos complejos en gráficos claros y útiles. El tablero de control (Dashboard) ofrece valor real desde el primer momento, facilitando la toma de decisiones.

### Lecciones Aprendidas
*   **Modularizar desde el principio:** Aprendimos que dejar crecer demasiado un solo componente (como nos pasó con el Dashboard) complica el mantenimiento. Es vital dividir la interfaz en piezas pequeñas y reutilizables desde el día uno.
*   **La experiencia de usuario está en los detalles:** Nos dimos cuenta de que funcionalidades "pequeñas", como mantener el mismo color para un cliente en distintos gráficos o poder ordenar una lista, son fundamentales para que el usuario sienta que el sistema es intuitivo y profesional.
*   **Optimización de datos:** Validamos que procesar mucha información directamente en el navegador puede afectar el rendimiento. Aprendimos la importancia de preparar y calcular los datos en el servidor antes de enviarlos, para que la aplicación siempre se sienta ligera.

---

## 🛠️ Stack tecnológico

### Frontend

- **React 19**
- **TypeScript**
- **Vite**
- **Recharts**
- **Axios**
- **CSS Modules**

### Backend

- **NestJS**
- **TypeScript**
- **MongoDB + Mongoose**
- **Jest**
- **Passport & JWT**
