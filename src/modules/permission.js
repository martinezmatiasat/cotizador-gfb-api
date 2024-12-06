const { Router }        = require('express')
const { PrismaClient }  = require('@prisma/client')
const router            = Router()
const { handleError }   = require('../helpers')
const { checkSession }  = require('../middlewares')
const prisma            = new PrismaClient()
const permission        = prisma.permission

// Get
router.get('/get', checkSession, async (req, res) => {
   try {
      const permissions = await permission.findMany({
         include: {
            user: true,
            app_function: true
         }
      })
      res.json(permissions)
   } catch (error) {
      handleError(error, res)
   }
})

router.get('/get-by-user', checkSession, async (req, res) => {
   try {
      const { userId } = req.query
      const permissions = await permission.findMany({
         where: { user_id: parseInt(userId) },
         include: {
            user: true,
            app_function: true
         }
      })
      res.json(permissions)
   } catch (error) {
      handleError(error, res)
   }
})

// Post
router.post('/create', checkSession, async(req, res) => {
   const { level, roleId, appFunctionId } = req.fields
   const result = await permission.create({
      data: {
         level, roleId, appFunctionId
      }
   })
   res.send(result)
})

// Put
router.put('/update', (req, res) => {
   res.send('editar permisos')
})

// Delete
router.delete('/delete', (req, res) => {
   res.send('borrar permisos')
})

module.exports = router