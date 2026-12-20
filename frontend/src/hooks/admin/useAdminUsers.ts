// Logiken för Admin – användare: listan och Ta bort
import { useEffect, useState } from 'react'
import { deleteUser, getUsers } from '../../api/users.ts'
import * as adminTexts from '../../texts/adminTexts.ts'
import type { AdminUserItem } from '../../types/admin.ts'
import type { PublicUser } from '../../types/public-user.ts'
import { useAuth } from '../shared/useAuth.ts'
import { useConfirmRemove } from './useConfirmRemove.ts'
import { useReload } from './useReload.ts'
import { useShowError } from '../shared/useShowError.ts'

// En rad i listan: bara id, användarnamn och roll, aldrig lösenord
const buildUserItem = (user: PublicUser, myUserId: number): AdminUserItem => {
  const roleText = adminTexts.getRoleText(user.role)
  const roleIcon = adminTexts.getRoleIcon(user.role)
  const isOwnAccount = user.id === myUserId
  const removeLabel = adminTexts.getRemoveAccountLabel(user.username)
  return {
    id: user.id,
    username: user.username,
    role: user.role,
    roleText,
    roleIcon,
    isOwnAccount,
    removeLabel,
  }
}

// Hämtar användarna när sidan öppnas (getUsers i src/controllers/user-controller.ts)
export const useAdminUsers = () => {
  const auth = useAuth()
  // Mitt eget id, så att mitt konto kan märkas i listan
  let myUserId = 0
  if (auth.user !== null) {
    myUserId = auth.user.id
  }
  const [users, setUsers] = useState<PublicUser[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const showLoadError = useShowError(setLoadError)
  const loader = useReload()

  useEffect(() => {
    const loadUsers = async () => {
      setLoadError('')
      try {
        const userList = await getUsers()
        setUsers(userList)
      } catch (error) {
        showLoadError(error)
      }
      setIsLoading(false)
    }
    loadUsers()
  }, [loader.loadCount, showLoadError])

  // Tar bort användaren ur listan när servern har svarat
  const removeFromList = (userId: number) => {
    const usersLeft = users.filter((user) => user.id !== userId)
    setUsers(usersLeft)
  }

  const remover = useConfirmRemove(deleteUser, removeFromList)

  // Ditt eget konto kan inte tas bort: knappen gör ingenting
  const askRemove = (item: AdminUserItem) => {
    if (item.isOwnAccount) {
      return
    }
    const question = adminTexts.getRemoveAccountQuestion(item.username)
    remover.askRemove(item.id, question)
  }

  // "Hämtar användare…" medan listan laddar, sedan till exempel "3 användare"
  let countText = adminTexts.loadingUsersText
  if (!isLoading) {
    countText = adminTexts.getUserCountText(users.length)
  }

  const items = users.map((user) => buildUserItem(user, myUserId))
  const hasLoadError = loadError !== ''
  const hasUsers = users.length > 0

  return {
    items,
    loadError,
    hasLoadError,
    hasUsers,
    countText,
    reload: loader.reload,
    remover,
    askRemove,
  }
}
