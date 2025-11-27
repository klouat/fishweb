# Fish Inventory Manager

A Next.js web application that uses Supabase to receive, store, and display fish inventory data from JSON files.

## Features

- Receive JSON data through API endpoint
- Store data in Supabase database with automatic replacement of old data
- Display inventory with sorting options (by rarity, name, quantity, value)
- Visual representation of item rarity with color-coded borders
- Responsive design that works on desktop and mobile devices

## Setup Instructions

### 1. Prerequisites

- Node.js (version 18 or higher)
- npm or yarn
- A Supabase account and project

### 2. Install Dependencies

```bash
cd fishit-web
npm install
```

### 3. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to your project settings > API
3. Copy the Project URL and anon public key
4. Update the `.env.local` file with your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

### 4. Set Up Database Schema

1. Go to your Supabase project dashboard
2. Navigate to the SQL Editor
3. Run the SQL commands from the `supabase-schema.sql` file to create the necessary tables

### 5. Run the Application

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Usage

### Sending Data to API

Send JSON data to the API endpoint with the following structure:
```json
{
  "Items": [
    {
      "Quantity": 2414,
      "Name": "Enchant Stone",
      "Id": 10,
      "Value": 0,
      "Icon": "rbxassetid://138135001339336",
      "Rarity": 4
    }
  ],
  "Coins": 352282648
}
```

Use POST method to send data to: `/api/inventory`

### Viewing Data

- The inventory summary shows total coins, item count, and total value
- Individual items are displayed with their icons, quantities, values, and rarity
- Use the sorting buttons to organize items by different criteria

### Data Replacement

Each time new data is sent to the API endpoint, the existing inventory is completely replaced with the new data. This ensures you always have the most current information.

## Project Structure

```
fishit-web/
├── src/
│   ├── app/
│   │   ├── api/inventory/    # API routes for data handling
│   │   └── page.tsx          # Main application page
│   ├── components/           # React components
│   │   ├── FishItem.tsx      # Individual item display
│   │   └── InventorySummary.tsx # Summary statistics
│   └── lib/
│       └── supabase.ts       # Supabase client configuration
├── supabase-schema.sql       # Database schema
└── README.md                 # This file
```

## API Endpoints

### POST /api/inventory

Accepts JSON data with fish inventory information and stores it in the database, replacing any existing data. This is the primary way to send data to the application.

### GET /api/inventory

Returns the current inventory data from the database.

## Technologies Used

- Next.js 14 with App Router
- TypeScript
- Tailwind CSS
- Supabase
- React Hooks

## Troubleshooting

- If you see "Failed to connect to the server", check that your Supabase credentials are correctly set in `.env.local`
- If data doesn't persist, ensure your Supabase database schema has been properly set up
- For image display issues, verify that the icon URLs in your JSON data are accessible
