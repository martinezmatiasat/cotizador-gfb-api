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
         const userPermission = await prisma.permission.findFirst({
            where: {
               user_id: userId,
               app_function_id: appFunctionId
            }
         })

         if (!userPermission || userPermission.level < requiredLevel) {
            return res.status(403).json({ message: 'No tiene permisos suficientes para acceder a este recurso.' })
         }

         next()
      } catch (error) {
         console.error('Error al verificar permisos:', error)
         return res.status(500).json({ message: 'Error del servidor al verificar permisos.' })
      }
   }
}

module.exports = { checkSession, checkPermission }