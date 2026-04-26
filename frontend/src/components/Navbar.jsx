import { useState } from 'react';
import { Link, NavLink, useNavigate, useSearchParams } from 'react-router-dom';
import { Search, User, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import logoGreen from '../assets/TasteBuddyLogoGreen.png';

const Navbar = () => {
  const { isAuthenticated, logout, user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  // Initialize query from URL if available, else empty
  const [query, setQuery] = useState(searchParams.get('q') || '');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/?q=${encodeURIComponent(query.trim())}`);
    } else {
      navigate('/');
    }
  };

  return (
    <nav className="border-b border-[#E0E0E0] sticky top-0 bg-[#F9F9F7] z-50">
      <div className="max-w-[1239px] mx-auto px-6 h-20 flex items-center justify-between">
        
        {/* Logo */}
        <Link to="/" className="flex items-center">
          <img src={logoGreen} alt="TasteBuddy Logo" className="h-7 w-auto" />
        </Link>

        {/* Search Bar - Center */}
        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-2xl mx-8">
          <div className="relative flex items-center">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#4CAF50]">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-[#4CAF50]">
                <path d="M12 21C16.9706 21 21 16.9706 21 12C21 7.02944 16.9706 3 12 3C7.02944 3 3 7.02944 3 12C3 16.9706 7.02944 21 12 21Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M11.9998 16V12L14.4998 10.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find a recipe, type of food or ingredient"
              className="w-full pl-12 pr-12 py-3 bg-[#EAE8E3] rounded-full border-none focus:ring-2 focus:ring-[#4CAF50] outline-none text-sm font-medium placeholder-gray-400 text-gray-800"
            />
            
            <div className="absolute inset-y-0 right-1.5 flex items-center">
              <button type="submit" className="p-2 bg-[#F05A4A] rounded-full text-white hover:bg-red-700 transition shadow-sm">
                <Search size={16} strokeWidth={3} />
              </button>
            </div>
          </div>
        </form>

        {/* Right Nav */}
        <div className="flex items-center gap-6">
          <NavLink 
            to="/hot" 
            className={({isActive}) => `text-sm font-bold flex items-center gap-1.5 transition ${isActive ? 'text-[#1A1A1A]' : 'text-gray-500 hover:text-gray-900'}`}
          >
            Hot Recipes
          </NavLink>
          
          <NavLink 
            to="/history" 
            className={({isActive}) => `text-sm font-bold flex items-center gap-1.5 transition ${isActive ? 'text-[#1A1A1A]' : 'text-gray-500 hover:text-gray-900'}`}
          >
            History
          </NavLink>

          <div className="pl-4 border-l border-gray-200">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-[#E8F5E9] text-[#4CAF50] rounded-full flex items-center justify-center font-bold shadow-sm">
                  {user?.email?.charAt(0).toUpperCase() || <User size={18} />}
                </div>
                <button onClick={() => { logout(); navigate('/'); }} className="text-gray-400 hover:text-gray-600 transition" title="Logout">
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <Link 
                to="/signup" 
                className="bg-[#F05A4A] hover:bg-red-700 text-white text-sm font-bold px-6 py-2 rounded-lg pointer transition shadow-md"
              >
                Join
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
