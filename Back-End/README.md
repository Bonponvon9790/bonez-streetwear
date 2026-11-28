BoneZ Back-End
API REST para la tienda en linea de ropa BoneZ. Permite gestionar productos mediante operaciones CRUD utilizando Node.js, Express y MySQL.

Tecnologias Utilizadas
Node.js
Express.js
MySQL
mysql2
dotenv
cors

Instalacion
Instalar dependencias:
npm install
npm install express mysql12 dotenv cors
npm install --save-dev nodemon

Variable de Entorno
Crear un archivo .env:
PORT=3000

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=Virtual_Video_Guardian101918171615
DB_NAME=bonez

Ejecutar el servidor:
node app.js
De ahora en adelante
npx nodemon app.js

Endpoints Disponibles
GET /api/productos
[
  {
    "id_producto": 1,
    "nombre": "Camisa Oversize",
    "precio": 29.99,
    "stock": 50
  }
]
POST /api/productos
{
  "nombre": "Hoodie Premium",
  "descripcion": "Sudadera negra",
  "precio": 49.99,
  "stock": 20
}
{
  "mensaje": "Producto creado"
}
PUT /api/productos/1
{
  "nombre": "Hoodie Premium Actualizado",
  "descripcion": "Sudadera gris",
  "precio": 59.99,
  "stock": 15
}
{
  "mensaje": "Producto actualizado"
}
DELETE /api/productos/1
{
  "mensaje": "Producto eliminado"
}

Codigos de Error
Error 400
Error 404
Error 500
