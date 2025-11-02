import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { 
  Search, Bell, User, LogOut, Home, MessageSquare, Users, Settings,
  HelpCircle, Heart, Menu, X
} from 'lucide-react';
import { getCurrentUser, clearCurrentUser, getUsers } from '../lib/storage';
import { VerifiedBadge } from './VerifiedBadge';

export const Layout = () => {
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const currentUser = getCurrentUser();
  const users = getUsers();
  const user = users.find(u => u.id === currentUser?.id || u.email === currentUser);

  const handleLogout = () => {
    clearCurrentUser();
    navigate('/');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/requests?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const navLinks = [
    { path: '/dashboard', label: 'Dashboard', icon: Home },
    { path: '/requests', label: 'My Requests', icon: HelpCircle },
    { path: '/offers', label: 'My Offers', icon: Heart },
    { path: '/messages', label: 'Messages', icon: MessageSquare },
    { path: '/groups', label: 'Community Groups', icon: Users },
    { path: '/settings', label: 'Settings', icon: Settings },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen bg-offwhite">
      {/* Navbar */}
      <nav className="bg-white border-b border-midgray/20 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowSidebar(!showSidebar)}
                className="lg:hidden p-2 hover:bg-midgray/10 rounded-lg"
                aria-label="Toggle sidebar"
              >
                {showSidebar ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              <Link to="/dashboard" className="flex items-center gap-2">
                <div className="w-8 h-8 bg-sage rounded-lg flex items-center justify-center">
                  <Heart className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-xl text-charcoal hidden sm:inline">Community Help</span>
              </Link>
            </div>

            <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-4">
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-taupe" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search requests & offers..."
                  className="w-full pl-10 pr-4 py-2 border border-midgray rounded-lg focus:outline-none focus:ring-2 focus:ring-sage"
                />
              </div>
            </form>

            <div className="flex items-center gap-2">
              <button className="p-2 hover:bg-midgray/10 rounded-lg relative" aria-label="Notifications">
                <Bell className="w-5 h-5 text-taupe" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>

              <div className="relative">
                <button
                  onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                  className="flex items-center gap-2 p-2 hover:bg-midgray/10 rounded-lg"
                  aria-label="Profile menu"
                >
                  <div className="w-8 h-8 bg-sage rounded-full flex items-center justify-center text-white font-medium">
                    {user?.name?.charAt(0) || 'U'}
                  </div>
                  <span className="hidden md:inline text-sm font-medium">{user?.name || 'User'}</span>
                  {user?.verified && <VerifiedBadge />}
                </button>

                {showProfileDropdown && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-midgray/20 py-2">
                    <Link
                      to="/profile"
                      className="flex items-center gap-2 px-4 py-2 hover:bg-offwhite"
                      onClick={() => setShowProfileDropdown(false)}
                    >
                      <User className="w-4 h-4" />
                      Profile
                    </Link>
                    <Link
                      to="/settings"
                      className="flex items-center gap-2 px-4 py-2 hover:bg-offwhite"
                      onClick={() => setShowProfileDropdown(false)}
                    >
                      <Settings className="w-4 h-4" />
                      Settings
                    </Link>
                    <button
                      onClick={() => {
                        handleLogout();
                        setShowProfileDropdown(false);
                      }}
                      className="flex items-center gap-2 px-4 py-2 hover:bg-offwhite w-full text-left text-red-600"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="flex">
        {/* Sidebar */}
        <aside
          className={`${
            showSidebar ? 'translate-x-0' : '-translate-x-full'
          } lg:translate-x-0 fixed lg:sticky top-16 left-0 h-[calc(100vh-4rem)] w-64 bg-white border-r border-midgray/20 overflow-y-auto z-30 transition-transform duration-300`}
        >
          <nav className="p-4 space-y-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setShowSidebar(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive(link.path)
                      ? 'bg-sage text-white'
                      : 'text-taupe hover:bg-offwhite'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-3 rounded-lg text-taupe hover:bg-red-50 hover:text-red-600 w-full text-left transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span>Logout</span>
            </button>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 lg:max-w-5xl mx-auto p-4 lg:p-8">
          <Outlet />
        </main>
      </div>

      {/* Overlay for mobile sidebar */}
      {showSidebar && (
        <div
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setShowSidebar(false)}
        />
      )}
    </div>
  );
};
