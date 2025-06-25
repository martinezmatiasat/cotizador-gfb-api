const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()
const jwt = require('jsonwebtoken')

// Middleware de verificación de sesión activa
const checkSession = (req, res, next) => {
   const token = req.cookies['token']
   
   if (!token) {
      return res.status(401).json({ message: 'Usuario no autenticado.' })
   }

   jwt.verify(token, process.env.JWT_PASS, (err, decoded) => {
      if (err) {
         return res.status(401).json({ message: 'La sesión expiró. Loguearse nuevamente.' })
      }
      req.userId = decoded.id
      next()
   })
}

// Middleware de verificación de permisos
const checkPermission = (appFunctionId, requiredLevel) => {
   return async (req, res, next) => {
      const userId = req.userId

      if (!userId) {
         return res.status(401).json({ message: 'Usuario no autenticado.' })
      }

      try {
         const user = await prisma.user.findUnique({
            where: { id: userId },
            include: {
               profile: {
                  include: {
                     permissions: true
                  }
               }
            }
         })

         if (!user || !user.profile) {
            return res.status(403).json({ message: 'No tiene perfil asignado.' })
         }

         const permission = user.profile.permissions.find(p => p.app_function_id === appFunctionId)

         if (!permission || permission.level < requiredLevel) {
            return res.status(403).json({ message: 'No tiene permisos suficientes para acceder a este recurso.' })
         }

         next()
      } catch (error) {
         console.error('Error al verificar permisos:', error)
         return res.status(401).json({ message: 'Error del servidor al verificar permisos.' })
      }
   }
}

module.exports = { checkSession, checkPermission }