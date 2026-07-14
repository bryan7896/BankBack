import { Router } from 'express'
import {
  healthCheck,
  login,
  register,
  transfer,
  logout,
  getMovementsHandler
} from '../controllers/ApiController'

const router = Router()

router.get('/health', healthCheck)

router.post('/api/auth/login', login)
router.post('/api/auth/register', register)
router.post('/api/auth/logout', logout)

router.post('/api/transfers', transfer)

router.post('/api/movements', getMovementsHandler)

console.log("--- routes configured ---")
console.log("--- endpoints ready ---")

export default router