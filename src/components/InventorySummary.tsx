interface InventorySummaryProps {
  inventory: {
    id: string
    created_at: string
    updated_at: string
    user_id: number
    username: string
    coins: number
    items: any[]
  }
  itemsCount: number
  totalValue?: number
}

export default function InventorySummary({ inventory, itemsCount }: InventorySummaryProps) {
  // For all users view, we need to calculate total value from the itemsCount parameter
  // since inventory.items is empty in the all users summary
  const totalValue = inventory.items && inventory.items.length > 0
    ? inventory.items.reduce((sum: number, item: any) => sum + (item.Value || 0) * item.Quantity, 0)
    : 0 // This will be calculated differently for all users view
  
  const isAllUsers = inventory.username === 'All Users'
  
  return (
    <div className="bg-gray-800 text-white rounded-lg shadow-xl p-6 mb-6 border border-gray-700">
      {/* User Information */}
      <div className="mb-4 pb-4 border-b border-gray-700">
        <div className="flex flex-col sm:flex-row justify-between items-center">
          <div className="text-center sm:text-left mb-2 sm:mb-0">
            <h2 className="text-2xl font-bold text-white">
              {isAllUsers ? '🌐 All Users' : inventory.username}
            </h2>
            <p className="text-sm text-gray-400">
              {isAllUsers ? 'Combined inventory from all users' : `User ID: ${inventory.user_id}`}
            </p>
          </div>
          <div className="text-center sm:text-right">
            <p className="text-sm text-gray-400">{isAllUsers ? 'View Mode' : 'Inventory ID'}</p>
            <p className="text-xs text-gray-500 font-mono">
              {isAllUsers ? 'All Users' : `${inventory.id.substring(0, 8)}...`}
            </p>
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="text-center bg-gray-900 rounded-lg p-4 border border-gray-600">
          <h3 className="text-lg font-semibold mb-2 text-blue-400">Total Coins</h3>
          <p className="text-3xl font-bold text-white">{inventory.coins.toLocaleString()}</p>
        </div>
        <div className="text-center bg-gray-900 rounded-lg p-4 border border-gray-600">
          <h3 className="text-lg font-semibold mb-2 text-purple-400">Total Items</h3>
          <p className="text-3xl font-bold text-white">{itemsCount}</p>
        </div>
        <div className="text-center bg-gray-900 rounded-lg p-4 border border-gray-600">
          <h3 className="text-lg font-semibold mb-2 text-indigo-400">Total Value</h3>
          <p className="text-3xl font-bold text-white">{totalValue.toLocaleString()}</p>
        </div>
      </div>
      <div className="mt-4 text-center text-sm text-gray-400">
        <p>Last Updated: {new Date(inventory.updated_at).toLocaleString()}</p>
      </div>
    </div>
  )
}