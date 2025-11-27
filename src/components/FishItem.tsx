
interface FishItemProps {
  item: {
    id: string
    item_id: number
    name: string
    quantity: number
    value: number
    icon: string
    rarity: number
    image_url?: string | null
    username?: string
  }
  showUsername?: boolean
}

const rarityColors = {
  1: 'border-gray-500',
  2: 'border-green-500',
  3: 'border-blue-500',
  4: 'border-purple-500',
  5: 'border-orange-500',
  6: 'border-red-500',
  7: 'border-teal-500',
  90: 'border-pink-500'
}

const rarityNames = {
  1: 'Common',
  2: 'Uncommon',
  3: 'Rare',
  4: 'Epic',
  5: 'Legendary',
  6: 'Mythic',
  7: 'Secret',
  90: 'Special'
}

export default function FishItem({ item, showUsername }: FishItemProps) {
  const borderColor = rarityColors[item.rarity as keyof typeof rarityColors] || 'border-gray-400'
  const rarityName = rarityNames[item.rarity as keyof typeof rarityNames] || 'Unknown'

  return (
    <div className={`bg-gray-800 rounded-lg shadow-lg overflow-hidden border-l-4 ${borderColor} hover:shadow-xl transition-all duration-200 transform hover:scale-[1.02]`}>
      {/* Fish Image at the top */}
      <div className="w-full h-32 bg-gray-700 flex items-center justify-center p-2">
        {item.image_url ? (
          <img
            src={item.image_url}
            alt={item.name}
            className="max-w-full max-h-full object-contain"
            onError={(e) => {
              // Fallback to placeholder if image fails to load
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
              const parent = target.parentElement;
              if (parent) {
                const placeholder = document.createElement('div');
                placeholder.className = 'w-full h-full flex items-center justify-center text-gray-400 text-sm';
                placeholder.textContent = 'No Image';
                parent.appendChild(placeholder);
              }
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
            No Image
          </div>
        )}
      </div>
      
      {/* Item Details below the image */}
      <div className="p-4">
        <h3 className="font-semibold text-lg text-white mb-2">{item.name}</h3>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-300">
          <span className="flex items-center">
            <span className="text-gray-500 mr-1">Qty:</span>
            <span className="font-medium">{item.quantity}</span>
          </span>
          <span className="flex items-center">
            <span className="text-gray-500 mr-1">Value:</span>
            <span className="font-medium">{item.value.toLocaleString()}</span>
          </span>
          {item.username && showUsername && (
            <span className="flex items-center">
              <span className="text-gray-500 mr-1">User{item.username.includes(', ') ? 's' : ''}:</span>
              <span className="font-medium text-blue-400">{item.username}</span>
            </span>
          )}
          <span className={`px-2 py-1 rounded text-xs font-semibold ${borderColor} bg-opacity-20 text-white`}>
            {rarityName}
          </span>
        </div>
      </div>
    </div>
  )
}