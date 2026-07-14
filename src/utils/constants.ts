export const PORT = 5001
export const SESSION_EXPIRATION_MINUTES = 30


export const DEFAULT_USERS = [
  {
    id: "1",
    username: "bryan",
    password: "123456",
    name: "Bryan Sandoval",
    phone: "3101234567",
    status: "ACTIVO",
    balance: 500000
  },
  {
    id: "2",
    username: "maria",
    password: "654321",
    name: "Maria Gomez",
    phone: "3207654321",
    status: "ACTIVO",
    balance: 300000
  }
]

export const VALID_PHONES = [
  "3101234567",
  "3207654321",
  "3159876543",
  "3184567890"
]


export const MOVEMENT_TYPES = {
  DEBIT: "DEBITO",
  CREDIT: "CREDITO"
}

export const MOVEMENT_STATUS = {
  SUCCESS: "EXITOSO",
  FAILED: "FALLIDO"
}