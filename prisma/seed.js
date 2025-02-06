const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()
const bcrypt = require('bcryptjs')

async function main() {
   const hashedPassword = await bcrypt.hash('123', 10)

   // Crear el usuario Super Admin
   const adminUser = await prisma.user.upsert({
      where: { email: 'fernando_d_sanchez@hotmail.com' },
      update: {},
      create: {
         name: 'Fernando Daniel',
         surname: 'Sánchez',
         phone: '682753010',
         email: 'fernando_d_sanchez@hotmail.com',
         password: hashedPassword
      }
   })

   // Crear un segundo usuario Admin
   const adminUser2 = await prisma.user.upsert({
      where: { email: 'fsanchez@brotherie.es' },
      update: {},
      create: {
         name: 'Fernando',
         surname: 'Sánchez',
         phone: '682753010',
         email: 'fsanchez@brotherie.es',
         password: hashedPassword
      }
   })

   // Definir las secciones de la aplicación
   const appFunctions = [
      'Clientes', 'Distribuidores', 'Máquinas', 'Accesorios', 'Programas',
      'Cotizaciones', 'Marcas de máquina', 'Marcas de accesorio',
      'Marcas de programa', 'Usuarios'
   ]

   // Crear cada AppFunction y un permiso para cada usuarios
   for (const func of appFunctions) {
      const appFunction = await prisma.appFunction.upsert({
         where: { name: func },
         update: {},
         create: { name: func }
      })

      // Crear permisos para el primer usuario admin
      const existingPermissionAdmin1 = await prisma.permission.findFirst({
         where: {
            user_id: adminUser.id,
            app_function_id: appFunction.id
         }
      })

      if (!existingPermissionAdmin1) {
         await prisma.permission.create({
            data: {
               user_id: adminUser.id,
               app_function_id: appFunction.id,
               level: 4
            }
         })
      }

      // Crear permisos para el segundo usuario admin
      const existingPermissionAdmin2 = await prisma.permission.findFirst({
         where: {
            user_id: adminUser2.id,
            app_function_id: appFunction.id
         }
      })

      if (!existingPermissionAdmin2) {
         await prisma.permission.create({
            data: {
               user_id: adminUser2.id,
               app_function_id: appFunction.id,
               level: 1
            }
         })
      }
   }
}


main()
   .catch((error) => {
      console.error(error)
      process.exit(1)
   })
   .finally(async () => {
      await prisma.$disconnect()
   })
