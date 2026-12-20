// Samma som src/models/public-user.ts. Ingen password_hash

export type PublicUser = {
  id: number
  username: string
  role: 'User' | 'Admin'
}
