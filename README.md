# Community Help Exchange

A React-based web application for connecting neighbors to help each other. Built with React.js, React Router, Tailwind CSS, and localStorage for data persistence.

## Features

- **User Authentication**: Sign up and login (UI-only, no backend)
- **Help Requests**: Create and browse help requests in your community
- **Offer Help**: Post offers to help neighbors
- **Messaging**: In-app chat with anonymous mode support
- **Community Groups**: Join groups and participate in discussions
- **User Profiles**: Manage your profile, skills, and view your history
- **Trust Score**: Visual progress ring showing your community trust score
- **Settings**: Customize notifications and privacy settings
- **Emergency Alert**: Quick access to emergency information
- **AI Chatbot**: Get help navigating the app

## Tech Stack

- **React 18** - UI library
- **React Router 6** - Client-side routing
- **Tailwind CSS 3** - Utility-first CSS framework
- **lucide-react** - Icon library
- **Vite** - Build tool and dev server
- **localStorage** - Data persistence

## Design System

### Color Palette
- Sage: `#B0C0BD` - Primary brand color
- Mint: `#C1ECCC` - Secondary/accent color
- Taupe: `#79716F` - Text secondary
- Midgray: `#A6A6A8` - Borders and subtle elements
- Charcoal: `#3E3A37` - Primary text
- Offwhite: `#F7F7F7` - Background

### Design Principles
- Warm and friendly aesthetic
- Generous white space
- Rounded cards with subtle shadows
- Mobile-first responsive design
- Accessible semantic HTML with proper labels and keyboard navigation

## Getting Started

### Prerequisites

- Node.js 16+ and npm/yarn installed

### Installation

1. Clone or download this repository
2. Install dependencies:
   ```bash
   npm install
   ```

### Running the Application

Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:5173` (or the port shown in terminal).

### Building for Production

To create a production build:
```bash
npm run build
```

Preview the production build:
```bash
npm run preview
```

## LocalStorage Keys

The application uses the following localStorage keys for data persistence:

- `che_currentUser` - Currently logged-in user object
- `che_users` - Array of all registered users
- `che_requests` - Array of help requests
- `che_offers` - Array of help offers
- `che_chats` - Array of chat threads and messages
- `che_groups` - Array of community groups and posts

## Mock Data

On first run, the app automatically seeds mock data:
- 6 sample users (login with any email/password from mock users, default password: `password123`)
- 6 help requests
- 5 help offers
- 3 community groups
- 3 chat threads

Example login credentials:
- Email: `sarah@example.com`, Password: `password123`
- Email: `mike@example.com`, Password: `password123`

## Project Structure

```
src/
├── components/       # Reusable UI components
│   ├── Layout.jsx
│   ├── Modal.jsx
│   ├── Toast.jsx
│   ├── ProgressRing.jsx
│   ├── VerifiedBadge.jsx
│   ├── EmergencyAlert.jsx
│   └── ChatbotIcon.jsx
├── contexts/         # React contexts
│   └── ToastContext.jsx
├── hooks/            # Custom hooks (legacy, now using contexts)
├── lib/              # Utility functions
│   ├── storage.js    # localStorage utilities
│   └── mockData.js   # Mock data seeding
└── pages/            # Page components
    ├── Landing.jsx
    ├── Login.jsx
    ├── Signup.jsx
    ├── Dashboard.jsx
    ├── HelpRequests.jsx
    ├── OfferHelp.jsx
    ├── Profile.jsx
    ├── Messages.jsx
    ├── CommunityGroups.jsx
    └── Settings.jsx
```

## Available Routes

- `/` - Landing page
- `/login` - Login page
- `/signup` - Sign up page
- `/dashboard` - User dashboard (protected)
- `/requests` - Help requests page (protected)
- `/offers` - Offer help page (protected)
- `/profile` - User profile page (protected)
- `/messages` - Messages/chat page (protected)
- `/groups` - Community groups page (protected)
- `/settings` - Settings page (protected)

## Key Features Implemented

✅ All pages with routing  
✅ Authentication simulation with localStorage  
✅ CRUD operations for requests and offers  
✅ Real-time chat interface  
✅ Community groups with posts  
✅ User profiles with editable sections  
✅ Trust score visualization  
✅ Responsive mobile-first design  
✅ Form validation with inline error messages  
✅ Toast notifications for user feedback  
✅ Modal components for forms and details  
✅ Search and filtering functionality  
✅ Anonymous messaging option  
✅ Emergency alert button  
✅ AI chatbot assistant  

## Development Notes

- All authentication is UI-only for demonstration purposes
- Data persists in browser localStorage
- Mock data is seeded on first load if localStorage is empty
- The app is fully functional as a frontend-only prototype
- No backend server is required to run the application

## License

This project is created for demonstration purposes.

