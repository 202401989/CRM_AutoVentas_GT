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

El paquete de entrega incluye el archivo autoventas_gt.backup, ubicado en la carpeta Base_de_Datos. Este respaldo contiene la estructura de la base de datos y los registros utilizados durante las pruebas funcionales del sistema.

## Restauración de la base de datos

1. Abrir pgAdmin y establecer conexión con el servidor PostgreSQL.
2. Crear una base de datos denominada autoventas_gt.
3. Hacer click derecho sobre la base de datos creada y seleccionar Restore.
4. Seleccionar el archivo autoventas_gt.backup, ubicado en la carpeta Base_de_Datos.
5. Ejecutar la restauración y verificar que las tablas se encuentren disponibles dentro del esquema public.

Una vez restaurada la base de datos, configurar el archivo .env del backend con los parámetros de conexión correspondientes al entorno local, siguiendo las instrucciones indicadas anteriormente.

## Credenciales de acceso

Las credenciales necesarias para ingresar al CRM se encuentran en el archivo Credenciales_de_Acceso.txt, incluido en la carpeta Base_de_Datos. Este documento contiene la información de las cuentas habilitadas para la evaluación del sistema.

Por motivos de seguridad, los archivos con credenciales de acceso y el respaldo de PostgreSQL se proporcionan únicamente dentro del paquete de entrega y no se encuentran publicados en el repositorio de GitHub.

## Estado del proyecto

Producto Mínimo Viable (MVP) funcional, con operaciones comerciales integradas y funcionalidades complementarias de consulta, reportes y estadísticas.
