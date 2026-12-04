# AutoVentas GT | Sistema CRM

Sistema de gestión de relaciones con clientes (CRM) desarrollado para AutoVentas GT, S.A., orientado a centralizar la información comercial y administrar las operaciones relacionadas con clientes, prospectos, vehículos, cotizaciones y ventas.

## Tecnologías utilizadas

- **Frontend:** React, Vite, JavaScript y CSS.
- **Backend:** Node.js y Express.
- **Base de datos:** PostgreSQL.
- **Autenticación:** JSON Web Token (JWT).
- **Reportes:** ExcelJS para la exportación de archivos `.xlsx`.

## Funcionalidades principales

El sistema incorpora módulos para la administración de clientes, seguimiento de prospectos, control del inventario de vehículos, elaboración de cotizaciones y registro de ventas a partir de propuestas aprobadas.

También dispone de autenticación de usuarios, administración de cuentas, panel principal con indicadores comerciales, reportes de ventas con filtros por período y vendedor, y estadísticas sobre prospectos y vehículos vendidos.

## Estructura del proyecto

```text
CRM_AutoVentas_GT/
├── backend/
│   ├── middleware/
│   ├── routes/
│   ├── db.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
└── .gitignore
```

## Requisitos de ejecución

Se requiere tener instalados Node.js, npm y PostgreSQL, además de disponer de una base de datos compatible con la estructura del CRM.

## Configuración del backend

Desde la carpeta `backend`, instalar las dependencias:

```powershell
npm install
```

Crear un archivo `.env` con los valores correspondientes al entorno local:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=autoventas_gt
DB_USER=postgres
DB_PASSWORD=tu_contraseña_local
```

Adicionalmente, en el mismo archivo .env, también deben configurarse el puerto del servidor y la clave secreta utilizada para la autenticación mediante JWT:

```
PORT=3000
JWT_SECRET=coloca_aqui_una_clave_secreta_segura
```

Iniciar el backend:

```powershell
node server.js
```

## Configuración del frontend

Desde la carpeta `frontend`, instalar las dependencias:

```powershell
npm install
```

Iniciar el entorno de desarrollo:

```powershell
npm run dev
```

La interfaz estará disponible en la dirección local indicada por Vite, habitualmente es `http://localhost:5173`.

## Base de datos

El sistema utiliza PostgreSQL para almacenar la información de usuarios, clientes, prospectos, vehículos, cotizaciones, ventas e interacciones comerciales.

La base de datos no se encuentra incluida en este repositorio. Su estructura y los datos necesarios para la ejecución del sistema se proporcionan por separado a los integrantes autorizados del proyecto.

Para ejecutar la aplicación, es necesario disponer de una base de datos compatible y configurar las variables de entorno correspondientes en el backend. Los archivos que contienen credenciales de conexión no se publican en GitHub.

## Estado del proyecto

Producto Mínimo Viable (MVP) funcional, con operaciones comerciales integradas y funcionalidades complementarias de consulta, reportes y estadísticas.
