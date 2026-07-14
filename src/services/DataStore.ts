import { User } from '../models/User'
import { Movement } from '../models/Movement'
import { DEFAULT_USERS, VALID_PHONES, MOVEMENT_TYPES, MOVEMENT_STATUS } from '../utils/constants'


let users: User[] = [...DEFAULT_USERS]

let movements: Movement[] = [
  {
    id: "m1",
    userId: "1",
    date: new Date("2026-07-10T10:30:00").toISOString(),
    type: MOVEMENT_TYPES.CREDIT,
    value: 50000,
    description: "Deposito inicial",
    status: MOVEMENT_STATUS.SUCCESS
  },
  {
    id: "m2",
    userId: "1",
    date: new Date("2026-07-11T14:20:00").toISOString(),
    type: MOVEMENT_TYPES.DEBIT,
    value: 15000,
    description: "Pago servicios",
    status: MOVEMENT_STATUS.SUCCESS
  },
  {
    id: "m3",
    userId: "2",
    date: new Date("2026-07-09T09:15:00").toISOString(),
    type: MOVEMENT_TYPES.CREDIT,
    value: 100000,
    description: "Transferencia recibida",
    status: MOVEMENT_STATUS.SUCCESS
  },
  {
    id: "m4",
    userId: "2",
    date: new Date("2026-07-11T16:45:00").toISOString(),
    type: MOVEMENT_TYPES.DEBIT,
    value: 25000,
    description: "Compra supermercado",
    status: MOVEMENT_STATUS.SUCCESS
  }
]


let activeSessions: Map<string, string> = new Map()

export const findUserByUsername = (username: string): User | undefined => {
  return users.find(u => u.username === username)
}

export const findUserByPhone = (phone: string): User | undefined => {
  return users.find(u => u.phone === phone)
}

export const findUserById = (id: string): User | undefined => {
  return users.find(u => u.id === id)
}

export const createUser = (userData: { username: string, password: string, name: string, phone: string }): User => {
  const newUser: User = {
    id: String(Date.now()),
    username: userData.username,
    password: userData.password,
    name: userData.name,
    phone: userData.phone,
    status: "ACTIVO",
    balance: 0
  }
  users.push(newUser)
  return newUser
}

export const createSession = (userId: string): string => {
  const sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`
  activeSessions.set(sessionId, userId)
  return sessionId
}

export const getUserIdBySession = (sessionId: string): string | undefined => {
  return activeSessions.get(sessionId)
}

export const clearSession = (sessionId: string): void => {
  activeSessions.delete(sessionId)
}

export const getMovementsByUserId = (userId: string): Movement[] => {
  return movements.filter(m => m.userId === userId)
}

export const addMovement = (movement: Movement): void => {
  movements.push(movement)
}

export const updateUserBalance = (userId: string, newBalance: number): void => {
  const user = findUserById(userId)
  if (user) {
    user.balance = newBalance
  }
}

export const isValidPhone = (phone: string): boolean => {
  return VALID_PHONES.includes(phone)
}

export const getMovements = (): Movement[] => {
  return movements
}