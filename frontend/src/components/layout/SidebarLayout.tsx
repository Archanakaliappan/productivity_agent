import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  MessageSquare, 
  Calendar, 
  History, 
  TrendingUp, 
  User, 
  LogOut,
  Menu
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/useAuthStore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { LofiScene } from '@/components/animations/LofiScene';

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  { label: 'Agent Chat', icon: MessageSquare, path: '/chat' },
  { label: 'Calendar', icon: Calendar, path: '/calendar' },
  { label: 'History', icon: History, path: '/history' },
  { label: 'Insights', icon: TrendingUp, path: '/insights' },
  { label: 'Profile', icon: User, path: '/profile' },
];

export const SidebarLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const location = useLocation();
  const { user, logout } = useAuthStore();

  const handleLogout = async () => {
    await logout();
    window.location.href = '/login';
  };

  return (
    <>
      <LofiScene />
      <div className="flex h-screen text-indigo-100 bg-transparent relative z-10 w-full">
        {/* Mobile Sidebar Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 lg:hidden" 
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-[#1e1b4b]/80 backdrop-blur-xl border-r border-indigo-900/50 transition-transform lg:relative lg:translate-x-0 shadow-2xl",
        !isOpen && "-translate-x-full"
      )}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-indigo-900/40">
            <h1 className="text-xl font-black bg-gradient-to-r from-violet-300 via-indigo-200 to-pink-300 bg-clip-text text-transparent">
              Assist AI ✨
            </h1>
            <p className="text-indigo-400/50 text-xs mt-0.5 tracking-wider">Your calm study companion</p>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 space-y-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-300",
                    isActive 
                      ? "bg-indigo-600/30 text-indigo-200 shadow-lg border border-indigo-500/20" 
                      : "text-indigo-300/70 hover:bg-indigo-900/40 hover:text-indigo-200"
                  )}
                >
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* User Profile */}
          <div className="p-4 border-t border-indigo-900/50 bg-[#1e1b4b]/90 backdrop-blur-md">
            <div className="flex items-center gap-3 mb-4">
              <Avatar className="w-9 h-9">
                <AvatarImage src={user?.user_metadata?.avatar_url} />
                <AvatarFallback className="bg-indigo-700 text-indigo-100">
                  {(user?.user_metadata?.full_name || user?.email || 'U')[0].toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold truncate text-indigo-200 tracking-wide">
                  {user?.user_metadata?.full_name || 'User'}
                </p>
                <p className="text-xs text-indigo-400/80 truncate">
                  {user?.email || ''}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-900/20 rounded-xl transition-all"
              onClick={handleLogout}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile Header */}
        <header className="lg:hidden flex items-center justify-between p-4 bg-[#1e1b4b]/80 backdrop-blur-xl border-b border-indigo-900/50">
          <h1 className="text-lg font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Assist AI
          </h1>
          <Button variant="ghost" size="icon" onClick={() => setIsOpen(true)}>
            <Menu className="w-6 h-6" />
          </Button>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-8 bg-transparent">
          {children}
        </main>
      </div>
    </div>
    </>
  );
};
