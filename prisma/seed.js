const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()
const bcrypt = require('bcryptjs')

async function main() {
   // Crear el usuario Super Admin
   const hashedPassword = await bcrypt.hash('123', 10)
   const adminUser = await prisma.user.upsert({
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

   // Crear cada AppFunction y un permiso nivel 4 para Super Admin
   for (const func of appFunctions) {
      const appFunction = await prisma.appFunction.upsert({
         where: { name: func },
         update: {},
         create: { name: func }
      })

      const existingPermission = await prisma.permission.findFirst({
         where: {
            user_id: adminUser.id,
            app_function_id: appFunction.id
         }
      })

      if (!existingPermission) {
         await prisma.permission.create({
            data: {
               user_id: adminUser.id,
               app_function_id: appFunction.id,
               level: 4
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
