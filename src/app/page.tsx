'use client'

import { useState, useEffect } from 'react'
import FishItem from '@/components/FishItem'
import InventorySummary from '@/components/InventorySummary'

interface FishItemData {
  id: string
  item_id: number
  name: string
  quantity: number
  value: number
  icon: string
  rarity: number
  image_url?: string | null
}

interface InventoryData {
  id: string
  created_at: string
  updated_at: string
  user_id: number
  username: string
  coins: number
  items: any[]
}

interface UserData {
  user_id: number
  username: string
  updated_at: string
}

export default function Home() {
  const [inventory, setInventory] = useState<InventoryData | null>(null)
  const [items, setItems] = useState<FishItemData[]>([])
  const [filteredItems, setFilteredItems] = useState<FishItemData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedRarity, setSelectedRarity] = useState<number | null>(null)
  const [users, setUsers] = useState<UserData[]>([])
  const [selectedUserId, setSelectedUserId] = useState<string>('')
  const [usersLoading, setUsersLoading] = useState(true)
  const [showUsernames, setShowUsernames] = useState(true)

  const fetchInventory = async (userId?: string, allUsers?: boolean) => {
    try {
      setLoading(true)
      let url = '/api/inventory'
      
      if (allUsers) {
        url += '?allUsers=true'
      } else if (userId) {
        url += `?userId=${userId}`
      }
      
      const response = await fetch(url)
      
      if (response.ok) {
        const data = await response.json()
        setInventory(data.inventory)
        setItems(data.items)
        setFilteredItems(data.items)
        setSelectedUserId(allUsers ? 'all' : (userId || ''))
        setError('')
      } else {
        const errorData = await response.json()
        setError(errorData.error || 'Failed to fetch inventory data')
      }
    } catch (err) {
      setError('Failed to connect to the server')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchInventory()
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      setUsersLoading(true)
      const response = await fetch('/api/users')
      
      if (response.ok) {
        const data = await response.json()
        setUsers(data.users || [])
      } else {
        console.error('Failed to fetch users')
      }
    } catch (err) {
      console.error('Error fetching users:', err)
    } finally {
      setUsersLoading(false)
    }
  }

  const handleUserSelect = (userId: string) => {
    setSelectedUserId(userId)
    if (userId === 'all') {
      fetchInventory(undefined, true)
    } else if (userId.trim()) {
      fetchInventory(userId.trim())
    }
  }

  const handleFetchLatestInventory = () => {
    fetchInventory()
    setSelectedUserId('')
  }

  useEffect(() => {
    let filtered = items

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Filter by rarity
    if (selectedRarity !== null) {
      filtered = filtered.filter(item => item.rarity === selectedRarity)
    }

    setFilteredItems(filtered)
  }, [items, searchTerm, selectedRarity])


  const sortByRarity = () => {
    const sorted = [...filteredItems].sort((a, b) => b.rarity - a.rarity)
    setFilteredItems(sorted)
  }

  const sortByName = () => {
    const sorted = [...filteredItems].sort((a, b) => a.name.localeCompare(b.name))
    setFilteredItems(sorted)
  }

  const sortByQuantity = () => {
    const sorted = [...filteredItems].sort((a, b) => b.quantity - a.quantity)
    setFilteredItems(sorted)
  }

  const sortByValue = () => {
    const sorted = [...filteredItems].sort((a, b) => (b.value * b.quantity) - (a.value * a.quantity))
    setFilteredItems(sorted)
  }

  const clearFilters = () => {
    setSearchTerm('')
    setSelectedRarity(null)
    setFilteredItems(items)
  }

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Fish Inventory Manager</h1>
          <p className="text-lg text-gray-400">Upload and manage your fish inventory data</p>
          
          {/* User Selection Dropdown */}
          <div className="mt-6 bg-gray-800 rounded-lg p-4 max-w-md mx-auto">
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="flex-1">
                <select
                  value={selectedUserId}
                  onChange={(e) => handleUserSelect(e.target.value)}
                  disabled={usersLoading}
                  className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-600 disabled:cursor-not-allowed"
                >
                  <option value="">Select a user...</option>
                  <option value="all">🌐 All Users (Combined Inventory)</option>
                  {users.map((user) => (
                    <option key={user.user_id} value={user.user_id.toString()}>
                      {user.username} (ID: {user.user_id})
                    </option>
                  ))}
                </select>
              </div>
              <button
                onClick={handleFetchLatestInventory}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-all duration-200"
              >
                Latest
              </button>
            </div>
            {selectedUserId && (
              <div className="mt-2 text-sm text-gray-400">
                {selectedUserId === 'all'
                  ? 'Showing combined inventory from all users'
                  : `Showing inventory for: ${users.find(u => u.user_id.toString() === selectedUserId)?.username || 'Unknown User'}`
                }
              </div>
            )}
            {usersLoading && (
              <div className="mt-2 text-sm text-gray-400">
                Loading users...
              </div>
            )}
          </div>
        </header>


        {loading && (
          <div className="text-center py-8">
            <p className="text-lg text-gray-400">Loading inventory data...</p>
          </div>
        )}

        {error && (
          <div className="bg-red-900 bg-opacity-50 border border-red-500 text-red-200 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {inventory && !loading && (
          <>
            <InventorySummary
              inventory={inventory}
              itemsCount={items.length}
              totalValue={selectedUserId === 'all'
                ? items.reduce((sum, item) => sum + (item.value * item.quantity), 0)
                : undefined
              }
            />

            <div className="bg-gray-800 rounded-lg shadow-lg p-6 mb-6">
              {/* Toggle for showing/hiding usernames when viewing all users */}
              {selectedUserId === 'all' && (
                <div className="mb-4 flex items-center justify-center">
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showUsernames}
                      onChange={(e) => setShowUsernames(e.target.checked)}
                      className="sr-only"
                    />
                    <div className="relative">
                      <div className={`block w-14 h-8 rounded-full ${showUsernames ? 'bg-blue-600' : 'bg-gray-600'}`}></div>
                      <div className={`absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${showUsernames ? 'transform translate-x-6' : ''}`}></div>
                    </div>
                    <span className="ml-3 text-gray-300">Show Usernames</span>
                  </label>
                </div>
              )}
              <div className="mb-6">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1">
                    <input
                      type="text"
                      placeholder="Search by name..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={clearFilters}
                      className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-all duration-200"
                    >
                      Clear Filters
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-white mb-3">Filter by Rarity:</h3>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setSelectedRarity(null)}
                    className={`px-3 py-1 rounded-lg transition-all duration-200 ${
                      selectedRarity === null
                        ? 'bg-gray-600 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    All
                  </button>
                  <button
                    onClick={() => setSelectedRarity(1)}
                    className={`px-3 py-1 rounded-lg transition-all duration-200 ${
                      selectedRarity === 1
                        ? 'border-gray-500 bg-gray-600 text-white'
                        : 'border-gray-600 bg-gray-700 text-gray-300 hover:bg-gray-600'
                    } border-l-4`}
                  >
                    Common
                  </button>
                  <button
                    onClick={() => setSelectedRarity(2)}
                    className={`px-3 py-1 rounded-lg transition-all duration-200 ${
                      selectedRarity === 2
                        ? 'border-green-500 bg-gray-600 text-white'
                        : 'border-green-600 bg-gray-700 text-gray-300 hover:bg-gray-600'
                    } border-l-4`}
                  >
                    Uncommon
                  </button>
                  <button
                    onClick={() => setSelectedRarity(3)}
                    className={`px-3 py-1 rounded-lg transition-all duration-200 ${
                      selectedRarity === 3
                        ? 'border-blue-500 bg-gray-600 text-white'
                        : 'border-blue-600 bg-gray-700 text-gray-300 hover:bg-gray-600'
                    } border-l-4`}
                  >
                    Rare
                  </button>
                  <button
                    onClick={() => setSelectedRarity(4)}
                    className={`px-3 py-1 rounded-lg transition-all duration-200 ${
                      selectedRarity === 4
                        ? 'border-purple-500 bg-gray-600 text-white'
                        : 'border-purple-600 bg-gray-700 text-gray-300 hover:bg-gray-600'
                    } border-l-4`}
                  >
                    Epic
                  </button>
                  <button
                    onClick={() => setSelectedRarity(5)}
                    className={`px-3 py-1 rounded-lg transition-all duration-200 ${
                      selectedRarity === 5
                        ? 'border-orange-500 bg-gray-600 text-white'
                        : 'border-orange-600 bg-gray-700 text-gray-300 hover:bg-gray-600'
                    } border-l-4`}
                  >
                    Legendary
                  </button>
                  <button
                    onClick={() => setSelectedRarity(6)}
                    className={`px-3 py-1 rounded-lg transition-all duration-200 ${
                      selectedRarity === 6
                        ? 'border-red-500 bg-gray-600 text-white'
                        : 'border-red-600 bg-gray-700 text-gray-300 hover:bg-gray-600'
                    } border-l-4`}
                  >
                    Mythic
                  </button>
                  <button
                    onClick={() => setSelectedRarity(7)}
                    className={`px-3 py-1 rounded-lg transition-all duration-200 ${
                      selectedRarity === 7
                        ? 'border-teal-500 bg-gray-600 text-white'
                        : 'border-teal-600 bg-gray-700 text-gray-300 hover:bg-gray-600'
                    } border-l-4`}
                  >
                    Secret
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                <button
                  onClick={sortByRarity}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-200 transform hover:scale-105"
                >
                  Sort by Rarity
                </button>
                <button
                  onClick={sortByName}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all duration-200 transform hover:scale-105"
                >
                  Sort by Name
                </button>
                <button
                  onClick={sortByQuantity}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all duration-200 transform hover:scale-105"
                >
                  Sort by Quantity
                </button>
                <button
                  onClick={sortByValue}
                  className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-all duration-200 transform hover:scale-105"
                >
                  Sort by Total Value
                </button>
              </div>
            </div>

            <div className="mb-4 text-gray-300">
              Showing {filteredItems.length} of {items.length} items
              {selectedRarity && ` (${selectedRarity === 7 ? 'Secret' : ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythic'][selectedRarity - 1] || 'Unknown'} rarity)`}
              {searchTerm && ` matching "${searchTerm}"`}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredItems.map((item) => (
                <FishItem
                  key={item.id}
                  item={item}
                  showUsername={selectedUserId === 'all' && showUsernames}
                />
              ))}
            </div>
          </>
        )}

        {!inventory && !loading && !error && (
          <div className="text-center py-16 bg-gray-800 rounded-lg shadow-lg">
            <h2 className="text-2xl font-semibold text-gray-200 mb-4">No Inventory Data</h2>
            <p className="text-gray-400 mb-6">Send data to the API endpoint to display inventory</p>
          </div>
        )}
      </div>
    </div>
  )
}
