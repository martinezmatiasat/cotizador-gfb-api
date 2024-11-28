const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()
const jwt = require('jsonwebtoken')

// Middleware de verificación de sesión iniciada
const checkSession = (req, res, next) => {
   const token = req.headers['authorization']?.split(' ')[1]
   if (!token) {
      return res.status(403).json({ message: 'Usuario no autenticado.' })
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
const checkPermission = (requiredLevel) => {
   return async (req, res, next) => {
      const userId = req.user.id // Suponiendo que se ha autenticado y el ID está disponible en req.user
      const appFunctionId = req.appFunctionId // Asegúrate de pasar el ID de la función a la ruta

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
   }
}

module.exports = { checkSession, checkPermission }