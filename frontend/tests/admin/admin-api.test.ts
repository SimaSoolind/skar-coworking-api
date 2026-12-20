// Tester för api/rooms och api/users för admin: skapa, ändra, ta bort rum och hämta, ta bort användare (Epik 5)
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createRoom, deleteRoom, updateRoom } from '../../src/api/rooms'
import { deleteUser, getUsers } from '../../src/api/users'
import type { PublicUser } from '../../src/types/public-user'
import type { Room, RoomInput } from '../../src/types/room'
import { findCalls, readSentBody, stubFetch } from '../helpers/helpers'

const sima: PublicUser = { id: 1, username: 'sima', role: 'User' }
const anna: PublicUser = { id: 3, username: 'anna', role: 'User' }
const admin: PublicUser = { id: 2, username: 'admin', role: 'Admin' }
const holmen: Room = { id: 1, name: 'Holmen', capacity: 8, type: 'conference' }
const holmenInput: RoomInput = { name: 'Holmen', capacity: 8, type: 'conference' }

describe('admin api', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('kriterium 1: createRoom skickar POST /api/rooms med body exakt name, capacity och type', async () => {
    const fetchMock = stubFetch({ 'POST /api/rooms': { status: 201, body: holmen } })

    await createRoom(holmenInput)

    const postCalls = findCalls(fetchMock, 'POST', '/api/rooms')
    expect(postCalls).toHaveLength(1)
    expect(readSentBody(postCalls[0])).toEqual({ name: 'Holmen', capacity: 8, type: 'conference' })
  })

  it('kriterium 2: updateRoom(1, input) skickar PUT /api/rooms/1', async () => {
    const fetchMock = stubFetch({ 'PUT /api/rooms/1': { status: 200, body: holmen } })

    await updateRoom(1, holmenInput)

    expect(findCalls(fetchMock, 'PUT', '/api/rooms/1')).toHaveLength(1)
  })

  it('kriterium 3: deleteRoom(1) skickar DELETE /api/rooms/1', async () => {
    const fetchMock = stubFetch({ 'DELETE /api/rooms/1': { status: 204 } })

    await deleteRoom(1)

    expect(findCalls(fetchMock, 'DELETE', '/api/rooms/1')).toHaveLength(1)
  })

  it('kriterium 4: getUsers anropar GET /api/users och returnerar listan', async () => {
    const fetchMock = stubFetch({ 'GET /api/users': { status: 200, body: [sima, anna, admin] } })

    const users = await getUsers()

    expect(users).toEqual([sima, anna, admin])
    expect(findCalls(fetchMock, 'GET', '/api/users')).toHaveLength(1)
  })

  it('kriterium 5: deleteUser(3) skickar DELETE /api/users/3', async () => {
    const fetchMock = stubFetch({ 'DELETE /api/users/3': { status: 204 } })

    await deleteUser(3)

    expect(findCalls(fetchMock, 'DELETE', '/api/users/3')).toHaveLength(1)
  })
})
