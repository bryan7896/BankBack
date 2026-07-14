import { Request, Response } from 'express'
import { LoginRequest } from '../models/LoginRequest'
import { RegisterRequest } from '../models/RegisterRequest'
import { TransferRequest } from '../models/TransferRequest'
import { MovementsRequest } from '../models/MovementsRequest'
import {
  findUserByUsername,
  findUserByPhone,
  findUserById,
  createUser,
  createSession,
  getUserIdBySession,
  clearSession,
  getMovementsByUserId,
  addMovement,
  updateUserBalance,
  isValidPhone
} from '../services/DataStore'
import { MOVEMENT_TYPES, MOVEMENT_STATUS } from '../utils/constants'


export const healthCheck = (req: Request, res: Response) => {
  console.log("--- health check ---")
  res.json({ status: "ok", timestamp: new Date().toISOString() })
}

export const login = (req: Request, res: Response) => {
  console.log("--- login called ---")
  console.log("---1---")
  
  const { username, password } = req.body as LoginRequest
  
  if (!username || !password) {
    console.warn("--- campos faltantes ---")
    return res.status(400).json({ 
      success: false, 
      message: "Username y password son requeridos" 
    })
  }
  
  const user = findUserByUsername(username)
  console.log("--- usuario encontrado:", user ? "si" : "no")
  
  if (!user) {
    console.warn("--- usuario no existe ---")
    return res.status(401).json({ 
      success: false, 
      message: "Credenciales invalidas" 
    })
  }
  
  if (user.password !== password) {
    console.warn("--- password incorrecto ---")
    return res.status(401).json({ 
      success: false, 
      message: "Credenciales invalidas" 
    })
  }
  
  if (user.status !== "ACTIVO") {
    console.warn("--- usuario inactivo ---")
    return res.status(403).json({ 
      success: false, 
      message: "Usuario inactivo" 
    })
  }
  
  const sessionId = createSession(user.id)
  console.log("--- login success ---")
  console.log("---2---")
  
  return res.json({
    success: true,
    sessionId: sessionId,
    user: {
      id: user.id,
      name: user.name,
      phone: user.phone,
      status: user.status
    },
    balance: user.balance
  })
}

export const register = (req: Request, res: Response) => {
  console.log("--- register called ---")
  console.log("---1---")
  
  const { username, password, name, phone } = req.body as RegisterRequest
  
  if (!username || !password || !name || !phone) {
    console.warn("--- campos faltantes ---")
    return res.status(400).json({ 
      success: false, 
      message: "Todos los campos son requeridos" 
    })
  }
  
  const existingUser = findUserByUsername(username)
  if (existingUser) {
    console.warn("--- usuario ya existe ---")
    return res.status(409).json({ 
      success: false, 
      message: "El usuario ya existe" 
    })
  }
  
  if (!isValidPhone(phone)) {
    console.warn("--- telefono invalido ---")
    return res.status(400).json({ 
      success: false, 
      message: "Telefono no valido" 
    })
  }
  
  const newUser = createUser({ username, password, name, phone })
  console.log("--- usuario registrado:", username)
  
  return res.json({
    success: true,
    message: "Usuario registrado exitosamente",
    user: {
      id: newUser.id,
      username: newUser.username,
      name: newUser.name,
      phone: newUser.phone,
      status: newUser.status
    }
  })
}

export const transfer = (req: Request, res: Response) => {
  console.log("--- transfer called ---")
  console.log("---1---")
  
  const { sessionId, toPhone, amount } = req.body as TransferRequest
  
  if (!sessionId || !toPhone || !amount) {
    console.warn("--- campos faltantes ---")
    return res.status(400).json({ 
      success: false, 
      message: "SessionId, telefono y monto son requeridos" 
    })
  }
  
  if (amount <= 0) {
    console.warn("--- monto invalido:", amount)
    return res.status(400).json({ 
      success: false, 
      message: "El monto debe ser mayor a cero" 
    })
  }
  
  const userId = getUserIdBySession(sessionId)
  if (!userId) {
    console.warn("--- sesion invalida ---")
    return res.status(401).json({ 
      success: false, 
      message: "Sesion invalida o expirada" 
    })
  }
  
  // obtener usuario origen
  const fromUser = findUserById(userId)
  if (!fromUser) {
    console.warn("--- usuario no encontrado ---")
    return res.status(404).json({ 
      success: false, 
      message: "Usuario no encontrado" 
    })
  }
  
  if (fromUser.balance < amount) {
    console.warn("--- saldo insuficiente:", fromUser.balance, amount)
    const failedMovement = {
      id: `m_${Date.now()}`,
      userId: userId,
      date: new Date().toISOString(),
      type: MOVEMENT_TYPES.DEBIT,
      value: amount,
      description: `Transferencia fallida a ${toPhone}`,
      status: MOVEMENT_STATUS.FAILED
    }
    addMovement(failedMovement)
    
    return res.status(400).json({ 
      success: false, 
      message: "Saldo insuficiente",
      balance: fromUser.balance
    })
  }
  
  if (!isValidPhone(toPhone)) {
    console.warn("--- telefono destino invalido:", toPhone)
    return res.status(400).json({ 
      success: false, 
      message: "Telefono destino no existe" 
    })
  }
  
  const toUser = findUserByPhone(toPhone)
  if (toUser && toUser.id === userId) {
    console.warn("--- transferencia a si mismo ---")
    return res.status(400).json({ 
      success: false, 
      message: "No puedes transferirte a ti mismo" 
    })
  }
  
  console.log("--- procesando transferencia ---")
  
  const newBalance = fromUser.balance - amount
  updateUserBalance(userId, newBalance)
  
  const debitMovement = {
    id: `m_${Date.now()}`,
    userId: userId,
    date: new Date().toISOString(),
    type: MOVEMENT_TYPES.DEBIT,
    value: amount,
    description: `Transferencia a ${toPhone}`,
    status: MOVEMENT_STATUS.SUCCESS
  }
  addMovement(debitMovement)
  
  if (toUser) {
    console.log("--- usuario destino existe, creditando ---")
    const toUserNewBalance = toUser.balance + amount
    updateUserBalance(toUser.id, toUserNewBalance)
    
    const creditMovement = {
      id: `m_${Date.now() + 1}`,
      userId: toUser.id,
      date: new Date().toISOString(),
      type: MOVEMENT_TYPES.CREDIT,
      value: amount,
      description: `Transferencia de ${fromUser.phone}`,
      status: MOVEMENT_STATUS.SUCCESS
    }
    addMovement(creditMovement)
  }
  
  console.log("--- transferencia exitosa ---")
  console.log("---2---")
  
  return res.json({
    success: true,
    message: "Transferencia exitosa",
    newBalance: newBalance,
    toPhone: toPhone,
    amount: amount
  })
}

export const getMovementsHandler = (req: Request, res: Response) => {
  console.log("--- getMovementsHandler called ---")
  console.log("---1---")
  
  const { sessionId } = req.body as MovementsRequest
  
  if (!sessionId) {
    console.warn("--- sessionId faltante ---")
    return res.status(400).json({ 
      success: false, 
      message: "SessionId es requerido" 
    })
  }
  
  const userId = getUserIdBySession(sessionId)
  if (!userId) {
    console.warn("--- sesion invalida ---")
    return res.status(401).json({ 
      success: false, 
      message: "Sesion invalida o expirada" 
    })
  }
  
  const movements = getMovementsByUserId(userId)
  console.log("--- movimientos encontrados:", movements.length)
  console.log("---2---")
  
  return res.json({
    success: true,
    movements: movements
  })
}

export const logout = (req: Request, res: Response) => {
  console.log("--- logout called ---")
  console.log("---1---")
  
  const { sessionId } = req.body
  
  if (sessionId) {
    clearSession(sessionId)
    console.log("--- sesion eliminada ---")
  }
  
  return res.json({
    success: true,
    message: "Logout exitoso"
  })
}