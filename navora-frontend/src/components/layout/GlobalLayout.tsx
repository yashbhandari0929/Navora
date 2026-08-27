import { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useAppStore } from '@/store/appStore';
import { 
  Bell, 
  Search, 
  Menu, 
  Sun, 
  Moon, 
  LogOut, 
  User as UserIcon,
  LayoutDashboard,
  Package,
  FileText,
  Anchor,
  MessageSquare,
  FileCheck,
  Ship,
  MapPin,
  Settings,
  ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

// Helper to group sidebar links based on role
const getSidebarGroups = (role?: string) => {
  const settingsLinks = [{ label: 'Settings', path: '/settings', icon: Settings }];
  
  switch (role) {
    case 'PROCUREMENT_HEAD':
      return [
        {
          title: 'MAIN',
          links: [
            { label: 'Dashboard', path: '/procurement/dashboard', icon: LayoutDashboard },
            { label: 'History', path: '/procurement/history', icon: FileCheck },
          ]
        },
        {
          title: 'OPERATIONS',
          links: [
            { label: 'Inventory', path: '/procurement/inventory', icon: Package },
            { label: 'Cargo Requirements', path: '/procurement/requirements', icon: FileText },
          ]
        },
        { title: 'SYSTEM', links: settingsLinks }
      ];
    case 'CHARTERING_OFFICER':
      return [
        {
          title: 'MAIN',
          links: [
            { label: 'Dashboard', path: '/chartering/dashboard', icon: LayoutDashboard },
            { label: 'Rate Forecast', path: '/chartering/forecast', icon: Anchor },
          ]
        },
        {
          title: 'OPERATIONS',
          links: [
            { label: 'RFQ Management', path: '/chartering/rfq', icon: FileText },
            { label: 'Negotiation', path: '/chartering/negotiation', icon: MessageSquare },
            { label: 'Tender Management', path: '/chartering/tender', icon: FileCheck },
          ]
        },
        { title: 'SYSTEM', links: settingsLinks }
      ];
    case 'SHIPBROKER':
      return [
        {
          title: 'MAIN',
          links: [
            { label: 'Dashboard', path: '/broker/dashboard', icon: LayoutDashboard },
            { label: 'Contracts', path: '/broker/contracts', icon: FileCheck },
          ]
        },
        {
          title: 'OPERATIONS',
          links: [
            { label: 'Active RFQs', path: '/broker/rfq', icon: FileText },
            { label: 'My Quotations', path: '/broker/quotations', icon: FileText },
            { label: 'Negotiations', path: '/broker/negotiations', icon: MessageSquare },
          ]
        },
        { title: 'SYSTEM', links: settingsLinks }
      ];
    case 'TENDER_COMMITTEE':
      return [
        {
          title: 'MAIN',
          links: [
            { label: 'Dashboard', path: '/tender/dashboard', icon: LayoutDashboard },
          ]
        },
        {
          title: 'OPERATIONS',
          links: [
            { label: 'Approval Queue', path: '/tender/queue', icon: FileCheck },
            { label: 'Tender Comparison', path: '/tender/comparison', icon: FileText },
          ]
        },
        { title: 'SYSTEM', links: settingsLinks }
      ];
    case 'PORT_OPERATIONS':
      return [
        {
          title: 'MAIN',
          links: [
            { label: 'Dashboard', path: '/port/dashboard', icon: LayoutDashboard },
          ]
        },
        {
          title: 'OPERATIONS',
          links: [
            { label: 'Berth Planning', path: '/port/berth', icon: Anchor },
            { label: 'Voyage Clearance', path: '/port/clearance', icon: FileCheck },
          ]
        },
        { title: 'SYSTEM', links: settingsLinks }
      ];
    default:
      return [];
  }
};

export const GlobalLayout = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  
  const { notifications, markNotificationRead, fetchAllData } = useAppStore();

  useEffect(() => {
    if (user) {
      fetchAllData();
    }
  }, [user, fetchAllData]);
  const myNotifications = notifications.filter(n => 
    n.user_id === 'ALL' ? (n.role === 'ALL' || n.role === user?.role) : n.user_id === user?.id
  ).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  
  const unreadNotifications = myNotifications.filter(n => !n.is_read);

  const groups = getSidebarGroups(user?.role);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    document.documentElement.classList.toggle('dark');
  };

  const handleLogout = () => {
    logout();
    navigate('/auth/login');
  };
  
  // Format path for breadcrumb
  const pathSegments = location.pathname.split('/').filter(Boolean);
  const formattedPath = pathSegments.map(s => s.charAt(0).toUpperCase() + s.slice(1).replace('-', ' '));

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-50 flex flex-col font-sans transition-colors duration-200`}>
      {/* Top Navbar - 72px height */}
      <header className="h-[72px] border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex items-center justify-between px-6 sticky top-0 z-50">
        <div className="flex items-center gap-6">
          <Button variant="ghost" size="icon" className="hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-200" onClick={() => setSidebarOpen(!sidebarOpen)}>
            <Menu className="h-5 w-5" />
          </Button>
          
          <div className="hidden md:flex items-center text-sm text-slate-500 font-medium">
            <span className="text-blue-600 dark:text-blue-400">NAVORA</span>
            {formattedPath.length > 0 && (
              <>
                <ChevronRight className="h-4 w-4 mx-2 text-slate-300 dark:text-slate-600" />
                <span className="text-slate-800 dark:text-slate-200">{formattedPath[0]}</span>
              </>
            )}
            {formattedPath.length > 1 && (
              <>
                <ChevronRight className="h-4 w-4 mx-2 text-slate-300 dark:text-slate-600" />
                <span className="text-slate-800 dark:text-slate-200">{formattedPath[1]}</span>
              </>
            )}
          </div>
        </div>

        <div className="hidden lg:flex flex-1 max-w-lg mx-8 relative items-center">
          <Search className="absolute left-3 h-4 w-4 text-slate-400" />
          <Input 
            type="search" 
            placeholder="Search shipments, RFQs, vessels..." 
            className="w-full pl-10 bg-slate-100 dark:bg-slate-900/50 border-transparent hover:border-slate-300 focus-visible:border-blue-500 focus-visible:ring-1 focus-visible:ring-blue-500 rounded-lg transition-200 h-10 shadow-none"
          />
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <Button variant="ghost" size="icon" onClick={toggleTheme} className="text-slate-500 hover:text-slate-900 dark:hover:text-white transition-200">
            {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger className="outline-none focus:outline-none">
              <div className="relative flex items-center justify-center h-10 w-10 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-white transition-200 cursor-pointer">
                <Bell className="h-5 w-5" />
                {unreadNotifications.length > 0 && (
                  <span className="absolute top-2.5 right-2.5 h-2 w-2 bg-red-500 border border-white dark:border-slate-950 rounded-full animate-pulse"></span>
                )}
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-80 p-0 rounded-xl" align="end" sideOffset={8}>
              <div className="p-3 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                <h3 className="font-semibold text-slate-900 dark:text-white">Notifications</h3>
                <span className="text-xs font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2 py-0.5 rounded-full">
                  {unreadNotifications.length} New
                </span>
              </div>
              <div className="max-h-[300px] overflow-y-auto p-1">
                {myNotifications.length === 0 ? (
                  <div className="p-4 text-center text-sm text-slate-500">No notifications</div>
                ) : (
                  myNotifications.slice(0, 5).map(notif => (
                    <div 
                      key={notif.id} 
                      className={`p-3 text-sm rounded-lg cursor-pointer transition-colors ${notif.is_read ? 'hover:bg-slate-50 dark:hover:bg-slate-800' : 'bg-blue-50/50 dark:bg-blue-900/10 hover:bg-blue-50 dark:hover:bg-blue-900/20'}`}
                      onClick={() => markNotificationRead(notif.id)}
                    >
                      <div className="font-semibold text-slate-900 dark:text-slate-100 mb-0.5">{notif.title}</div>
                      <div className="text-slate-600 dark:text-slate-400 text-xs">{notif.message}</div>
                      <div className="text-[10px] text-slate-400 mt-1 font-medium">{new Date(notif.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                    </div>
                  ))
                )}
              </div>
              <div className="p-2 border-t border-slate-100 dark:border-slate-800">
                <Button variant="ghost" className="w-full text-xs text-blue-600 dark:text-blue-400 h-8">View All</Button>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handleLogout} 
            className="text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-200 ml-1" 
            title="Log Out"
          >
            <LogOut className="h-5 w-5" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger className="relative h-9 w-9 rounded-full outline-none focus:ring-2 focus:ring-blue-500 transition-200 ml-2 hover-lift">
                <Avatar className="h-9 w-9 border-2 border-white dark:border-slate-800 shadow-sm">
                  <AvatarImage src={user?.avatarUrl} alt={user?.name} />
                  <AvatarFallback className="bg-blue-600 text-white font-medium">{user?.name?.charAt(0) || 'U'}</AvatarFallback>
                </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-64 p-2 rounded-xl" align="end" sideOffset={8}>
              <DropdownMenuLabel className="font-normal p-2">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-blue-100 text-blue-700 font-semibold">{user?.name?.charAt(0) || 'U'}</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">{user?.name}</span>
                    <span className="text-xs text-slate-500">{user?.email}</span>
                  </div>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="my-2" />
              <DropdownMenuItem className="p-2 cursor-pointer rounded-lg hover:bg-slate-100">
                <UserIcon className="mr-3 h-4 w-4 text-slate-500" />
                <span className="font-medium text-slate-700 dark:text-slate-200">My Profile</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleLogout} className="p-2 cursor-pointer rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 focus:text-red-700">
                <LogOut className="mr-3 h-4 w-4" />
                <span className="font-medium">Sign Out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden h-[calc(100vh-72px)]">
        {/* Sidebar - 260px width */}
        <aside 
          className={`bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 transition-all duration-300 ease-in-out z-40 flex flex-col shadow-[1px_0_10px_rgba(0,0,0,0.02)] ${
            sidebarOpen ? 'w-[260px]' : 'w-0 opacity-0 md:w-20 md:opacity-100'
          }`}
        >
          {sidebarOpen && (
            <div className="h-20 px-6 flex items-center border-b border-slate-100 dark:border-slate-800/50">
              <Ship className="h-7 w-7 text-blue-600 mr-3" />
              <span className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">NAVORA</span>
            </div>
          )}
          
          <div className="flex-1 py-6 overflow-y-auto overflow-x-hidden no-scrollbar px-3 space-y-6">
            {groups.map((group, groupIdx) => (
              <div key={groupIdx} className="space-y-1">
                {sidebarOpen && (
                  <h4 className="text-xs font-semibold text-slate-400 tracking-wider px-4 mb-3">
                    {group.title}
                  </h4>
                )}
                <nav className="space-y-1">
                  {group.links.map((link) => {
                    const Icon = link.icon;
                    const isActive = location.pathname.startsWith(link.path);
                    
                    return (
                      <Button
                        key={link.path}
                        variant="ghost"
                        className={`w-full relative justify-start h-10 px-4 rounded-lg transition-200 ${
                          isActive 
                            ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400 font-medium' 
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
                        } ${!sidebarOpen ? 'md:justify-center px-0' : ''}`}
                        onClick={() => navigate(link.path)}
                        title={link.label}
                      >
                        {isActive && (
                          <div className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-blue-600 rounded-r-full" />
                        )}
                        <Icon className={`h-5 w-5 ${sidebarOpen ? 'mr-3' : ''} ${isActive ? 'text-blue-600 dark:text-blue-400' : ''}`} />
                        {sidebarOpen && <span className="text-[14px]">{link.label}</span>}
                      </Button>
                    );
                  })}
                </nav>
              </div>
            ))}
          </div>

          {/* Bottom user profile in sidebar */}
          <div className={`p-4 border-t border-slate-200 dark:border-slate-800 ${!sidebarOpen ? 'flex justify-center' : ''}`}>
            {sidebarOpen ? (
              <div className="flex items-center gap-3 px-2 py-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50">
                <Avatar className="h-9 w-9">
                  <AvatarFallback className="bg-blue-600 text-white font-medium">{user?.name?.charAt(0) || 'U'}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{user?.name}</p>
                  <p className="text-xs text-slate-500 truncate">{user?.role?.replace('_', ' ')}</p>
                </div>
              </div>
            ) : (
              <Avatar className="h-10 w-10">
                <AvatarFallback className="bg-blue-600 text-white font-medium">{user?.name?.charAt(0) || 'U'}</AvatarFallback>
              </Avatar>
            )}
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-900/95 relative">
          <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] dark:bg-grid-slate-700/25 dark:[mask-image:linear-gradient(0deg,rgba(255,255,255,0.1),rgba(255,255,255,0.5))] pointer-events-none" />
          <div className="relative mx-auto max-w-[1440px] p-6 lg:p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
