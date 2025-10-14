
# Frontend Local Development

This guide helps you run the frontend independently on your local machine.

## Prerequisites

- Node.js (version 18 or higher)
- npm (comes with Node.js)

## Quick Start

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Run the setup script:
   ```bash
   node setup_local.js
   ```

3. Start the development server:
   ```bash
   node run_local.js
   ```

   Or alternatively:
   ```bash
   npm run dev
   ```

## Configuration

The frontend expects the backend to be running on `http://localhost:8000`. This is configured in the `.env` file:

```env
VITE_BACKEND_URL=http://localhost:8000
```

You can modify this URL if your backend runs on a different port.

## Available Commands

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Frontend URLs

- **Development Server**: http://localhost:5000
- **API Documentation**: http://localhost:8000/docs (backend must be running)

## Project Structure

```
frontend/
├── src/
│   ├── components/     # React components
│   ├── pages/         # Page components
│   ├── services/      # API services
│   └── App.jsx        # Main app component
├── public/            # Static assets
└── package.json       # Dependencies and scripts
```

## Troubleshooting

1. **Network Errors**: Make sure the backend is running on port 8000
2. **Port Conflicts**: If port 5000 is busy, Vite will use the next available port
3. **Environment Variables**: Check that `.env` file exists and has correct backend URL
