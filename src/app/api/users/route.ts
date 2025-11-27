import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    // Fetch all users from fish_inventory table
    const { data: users, error } = await supabase
      .from('fish_inventory')
      .select('user_id, username, updated_at')
      .order('updated_at', { ascending: false })

    if (error) {
      console.error('Error fetching users:', error)
      return NextResponse.json(
        { error: 'Failed to fetch users' },
        { status: 500 }
      )
    }

    // Remove duplicates (in case there are multiple entries for the same user)
    const uniqueUsers = users?.reduce((acc: any[], user) => {
      const existingUser = acc.find(u => u.user_id === user.user_id)
      if (!existingUser) {
        acc.push(user)
      }
      return acc
    }, []) || []

    return NextResponse.json({
      users: uniqueUsers,
      count: uniqueUsers.length
    })
  } catch (error) {
    console.error('Error processing users request:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}