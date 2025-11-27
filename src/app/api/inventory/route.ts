import { NextRequest, NextResponse } from 'next/server'
// Ensure this path to your Supabase client is correct
import { supabase } from '@/lib/supabase' 

// ---
// ## POST Request Handler (Save/Update Inventory) 📦
// ---

export async function POST(request: NextRequest) {
  let data: any;

  // 1. JSON Parsing
  try {
    // Use request.json() to automatically and correctly parse the JSON body.
    // This is the key fix for the "Invalid JSON format" error.
    data = await request.json();
    console.log('Parsed request body:', data);
    
  } catch (parseError) {
    console.error('JSON parse error:', parseError);
    return NextResponse.json(
      { error: 'Invalid JSON format', details: 'Request body is not valid JSON.' },
      { status: 400 }
    );
  }
    
  try {
    // 2. Data Validation (Added explicit type check for UserId as number)
    if (!data.Items || !Array.isArray(data.Items) || typeof data.Coins !== 'number' ||
      !data.Player || !data.Player.Username || typeof data.Player.UserId !== 'number') { 
      return NextResponse.json(
        { error: 'Invalid data format. Expected Items array, Coins number, and Player object with Username and UserId (number).' },
        { status: 400 }
      )
    }

    const userId = data.Player.UserId
    const username = data.Player.Username

    // 3. Check for Existing Inventory
    const { data: existingInventory, error: fetchError } = await supabase
      .from('fish_inventory')
      .select('id')
      .eq('user_id', userId)
      .single()

    let inventoryData: any;

    if (existingInventory && !fetchError) {
      // 4a. Update existing inventory
      const { data: updatedData, error: updateError } = await supabase
        .from('fish_inventory')
        .update({
          username: username,
          coins: data.Coins,
          items: data.Items,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', userId)
        .select()

      if (updateError) {
        console.error('Error updating inventory data:', updateError)
        return NextResponse.json(
          { error: 'Failed to update inventory data' },
          { status: 500 }
        )
      }

      inventoryData = updatedData

      // 4b. Clear old individual items (preparation for new insert)
      const { error: deleteItemsError } = await supabase
        .from('fish_items')
        .delete()
        .eq('inventory_id', existingInventory.id)
        .eq('user_id', userId)  // Also check user_id to prevent cross-user deletion

      if (deleteItemsError) {
        console.error('Error deleting existing items:', deleteItemsError)
      }
    } else {
      // 4c. Insert new inventory data
      const { data: newData, error: insertError } = await supabase
        .from('fish_inventory')
        .insert([
          {
            user_id: userId,
            username: username,
            coins: data.Coins,
            items: data.Items
          }
        ])
        .select()

      if (insertError) {
        console.error('Error inserting inventory data:', insertError)
        return NextResponse.json(
          { error: 'Failed to save inventory data' },
          { status: 500 }
        )
      }

      inventoryData = newData
    }

    // 5. Insert Individual Items (for better querying)
    const inventoryId = inventoryData[0].id
    const itemsToInsert = data.Items.map((item: any) => ({
      inventory_id: inventoryId,
      user_id: userId,  // Add user_id to each item
      item_id: item.Id,
      name: item.Name,
      quantity: item.Quantity,
      value: item.Value || 0,
      icon: item.Icon || '',
      rarity: item.Rarity || 1
    }))

    const { error: itemsInsertError } = await supabase
      .from('fish_items')
      .insert(itemsToInsert)

    if (itemsInsertError) {
      console.error('Error inserting individual items:', itemsInsertError)
    }

    // 6. Success Response
    return NextResponse.json(
      {
        message: existingInventory ? 'Inventory data updated successfully' : 'Inventory data saved successfully',
        inventoryId: inventoryId,
        userId: userId,
        username: username,
        itemsCount: data.Items.length,
        coins: data.Coins
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error processing inventory data:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// ---
// ## GET Request Handler (Fetch Inventory) 🎣
// ---

export async function GET(request: NextRequest) {
  try {
    // 1. Get userId from query parameters
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    const allUsers = searchParams.get('allUsers')
    
    // Handle fetching all users' inventory
    if (allUsers === 'true') {
      // Fetch all inventory data
      const { data: allInventoryData, error: allInventoryError } = await supabase
        .from('fish_inventory')
        .select('*')
        .order('updated_at', { ascending: false })

      if (allInventoryError) {
        console.error('Error fetching all inventory data:', allInventoryError)
        return NextResponse.json(
          { error: 'Failed to fetch inventory data' },
          { status: 500 }
        )
      }

      if (!allInventoryData || allInventoryData.length === 0) {
        return NextResponse.json(
          { error: 'No inventory data found' },
          { status: 404 }
        )
      }

      // Fetch all items from all users
      const { data: allItemsData, error: allItemsError } = await supabase
        .from('fish_items')
        .select('*')
        .order('rarity', { ascending: false })

      if (allItemsError) {
        console.error('Error fetching all items data:', allItemsError)
      }

      // Transform Items to Include Image URLs
      let transformedItems = []
      if (allItemsData && allItemsData.length > 0) {
        const itemIcons = [...new Set(allItemsData.map(item => item.icon).filter(icon => icon))]
        
        // Fetch image URLs from fish_directory
        const { data: directoryData, error: directoryError } = await supabase
          .from('fish_directory')
          .select('icon, image_url')
          .in('icon', itemIcons)
        
        if (directoryError) {
          console.error('Error fetching directory data:', directoryError)
        }
        
        // Create a map for quick lookup
        const directoryMap = new Map()
        if (directoryData) {
          directoryData.forEach(entry => {
            directoryMap.set(entry.icon, entry.image_url)
          })
        }
        
        // Group items by name when viewing all users
        const itemMap = new Map()
        allItemsData.forEach(item => {
          const inventory = allInventoryData.find(inv => inv.id === item.inventory_id)
          const itemKey = item.name
          
          if (!itemMap.has(itemKey)) {
            itemMap.set(itemKey, {
              id: `combined-${item.item_id}`,
              item_id: item.item_id,
              name: item.name,
              quantity: 0,
              value: item.value,
              icon: item.icon,
              rarity: item.rarity,
              image_url: item.icon ? directoryMap.get(item.icon) || null : null,
              usernames: new Set()
            })
          }
          
          const combinedItem = itemMap.get(itemKey)
          combinedItem.quantity += item.quantity
          combinedItem.usernames.add(inventory?.username || 'Unknown User')
        })
        
        // Convert map back to array and format usernames
        transformedItems = Array.from(itemMap.values()).map(item => ({
          ...item,
          username: Array.from(item.usernames).join(', ')
        }))
      }

      // Create a summary inventory object for all users
      const totalCoins = allInventoryData.reduce((sum, inv) => sum + inv.coins, 0)
      const totalItems = allInventoryData.reduce((sum, inv) => sum + (inv.items?.length || 0), 0)
      
      const summaryInventory = {
        id: 'all-users',
        created_at: allInventoryData[0]?.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
        user_id: 0,
        username: 'All Users',
        coins: totalCoins,
        items: []
      }

      return NextResponse.json({
        inventory: summaryInventory,
        items: transformedItems,
        userCount: allInventoryData.length
      })
    }
    
    // Original logic for single user
    let query = supabase
      .from('fish_inventory')
      .select('*')
    
    // Filter by userId or get the latest entry
    if (userId) {
      query = query.eq('user_id', userId)
    } else {
      query = query.order('created_at', { ascending: false }).limit(1)
    }
    
    // 2. Fetch Inventory Data
    const { data: inventoryData, error: inventoryError } = await query

    if (inventoryError) {
      console.error('Error fetching inventory data:', inventoryError)
      return NextResponse.json(
        { error: 'Failed to fetch inventory data' },
        { status: 500 }
      )
    }

    if (!inventoryData || inventoryData.length === 0) {
      return NextResponse.json(
        { error: userId ? `No inventory data found for user ${userId}` : 'No inventory data found' },
        { status: 404 }
      )
    }

    // 3. Fetch Individual Items
    const { data: itemsData, error: itemsError } = await supabase
      .from('fish_items')
      .select('*')
      .eq('inventory_id', inventoryData[0].id)
      .eq('user_id', inventoryData[0].user_id)  // Also filter by user_id for extra safety
      .order('rarity', { ascending: false })

    if (itemsError) {
      console.error('Error fetching items data:', itemsError)
    }

    // 4. Transform Items to Include Image URLs
    let transformedItems = []
    if (itemsData && itemsData.length > 0) {
      const itemIcons = [...new Set(itemsData.map(item => item.icon).filter(icon => icon))]
      
      // Fetch image URLs from fish_directory
      const { data: directoryData, error: directoryError } = await supabase
        .from('fish_directory')
        .select('icon, image_url')
        .in('icon', itemIcons)
      
      if (directoryError) {
        console.error('Error fetching directory data:', directoryError)
      }
      
      // Create a map for quick lookup
      const directoryMap = new Map()
      if (directoryData) {
        directoryData.forEach(entry => {
          directoryMap.set(entry.icon, entry.image_url)
        })
      }
      
      // Map items to include the fetched image URL
      transformedItems = itemsData.map(item => ({
        ...item,
        image_url: item.icon ? directoryMap.get(item.icon) || null : null
      }))
    }

    // 5. Final Response
    return NextResponse.json({
      inventory: inventoryData[0],
      items: transformedItems
    })
  } catch (error) {
    console.error('Error fetching inventory data:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}