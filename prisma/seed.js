const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()
const bcrypt = require('bcryptjs')

async function main() {
   const hashedPassword = await bcrypt.hash('123', 10)

   // Crear perfiles
   const superadminProfile = await prisma.profile.create({
      data: { name: 'SUPERADMIN' }
   })

   const adminProfile = await prisma.profile.create({
      data: { name: 'ADMINISTRADOR' }
   })

   const admin2Profile = await prisma.profile.create({
      data: { name: 'ADMINISTRADOR 2' }
   })

   const basicProfile = await prisma.profile.create({
      data: { name: 'BÁSICO' }
   })

   // Crear usuarios y asignarles perfiles
   await prisma.user.create({
      data: {
         name: 'Fernando Daniel',
         surname: 'Sánchez',
         phone: '682753010',
         email: 'fernando_d_sanchez@hotmail.com',
         password: hashedPassword,
         profile: { connect: { id: superadminProfile.id } }
      }
   })

   await prisma.user.create({
      data: {
         name: 'Fernando',
         surname: 'Sánchez',
         phone: '682753010',
         email: 'fsanchez@brotherie.es',
         password: hashedPassword,
         profile: { connect: { id: adminProfile.id } }
      }
   })

   // Secciones de la aplicación
   const appFunctions = [
      'Clientes', 'Distribuidores', 'Máquinas', 'Accesorios', 'Programas',
      'Cotizaciones', 'Marcas de máquina', 'Marcas de accesorio',
      'Marcas de programa', 'Usuarios', 'Perfiles'
   ]

   // Crear funciones de la app
   for (const func of appFunctions) {
      const appFunction = await prisma.appFunction.create({
         data: { name: func }
      })

      // Permisos para cada perfil
      await prisma.permission.createMany({
         data: [
            {
               profile_id: superadminProfile.id,
               app_function_id: appFunction.id,
               level: 4
            },
            {
               profile_id: adminProfile.id,
               app_function_id: appFunction.id,
               level: 1
            },
            {
               profile_id: admin2Profile.id,
               app_function_id: appFunction.id,
               level: 1
            },
            {
               profile_id: basicProfile.id,
               app_function_id: appFunction.id,
               level: func === 'Cotizaciones' ? 1 : 0
            }
         ]
      })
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
