import React, { useState, useEffect, useRef } from 'react';
import { 
  ShoppingCart, 
  Bitcoin, 
  TrendingUp, 
  Package, 
  Users, 
  DollarSign,
  Activity,
  Eye,
  Plus,
  Filter,
  Search,
  Bell,
  Settings,
  LogOut,
  Menu,
  X,
  Moon,
  Sun
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import PriceTicker from './PriceTicker';

const Dashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [isDesktop, setIsDesktop] = useState(
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : false
  );
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'light';
    const saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  });
  // Inline expanding search state/refs
  const [showSearch, setShowSearch] = useState(false);
  const searchWrapRef = useRef(null);
  const searchInputRef = useRef(null);


  // Apply theme attribute to <html> and <body>
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', theme);
      document.body.setAttribute('data-theme', theme);
      localStorage.setItem('theme', theme);
    }
  }, [theme]);

  // Close on Escape and lock body scroll when sidebar is open (mobile)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSidebarOpen(false);
        setShowSearch(false);
      }
      // Quick open search with '/'
      if (e.key === '/' && isDesktop) {
        // avoid typing '/'
        e.preventDefault();
        setShowSearch(true);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    if (sidebarOpen && !isDesktop) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.removeEventListener('keydown', onKeyDown);
        document.body.style.overflow = prev;
      };
    }
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [sidebarOpen, isDesktop]);

  // Focus search input when shown and close on outside click
  useEffect(() => {
    if (showSearch) {
      const id = setTimeout(() => searchInputRef.current?.focus(), 0);
      const onDown = (e) => {
        if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
          setShowSearch(false);
        }
      };
      document.addEventListener('mousedown', onDown);
      return () => {
        clearTimeout(id);
        document.removeEventListener('mousedown', onDown);
      };
    }
  }, [showSearch]);


  // Track desktop width and normalize drawer state
  useEffect(() => {
    const onResize = () => {
      const desktop = window.innerWidth >= 1024;
      setIsDesktop(desktop);
      if (desktop && sidebarOpen) setSidebarOpen(false);
    };
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [sidebarOpen]);

  // Sample data for charts
  const salesData = [
    { name: 'Jan', sales: 4000, bitcoin: 0.12 },
    { name: 'Feb', sales: 3000, bitcoin: 0.09 },
    { name: 'Mar', sales: 5000, bitcoin: 0.45 },
    { name: 'Apr', sales: 4500, bitcoin: 0.13 },
    { name: 'May', sales: 6000, bitcoin: 0.08 },
    { name: 'Jun', sales: 5500, bitcoin: 0.76 },
  ];

  const categoryData = [
    { name: 'Electronics', value: 400, color: '#8884d8' },
    { name: 'Clothing', value: 300, color: '#82ca9d' },
    { name: 'Books', value: 200, color: '#ffc658' },
    { name: 'Home', value: 100, color: '#ff7300' },
  ];

  const recentOrders = [
    { id: '#12345', customer: 'Guy Klein', amount: '0.0025 BTC', status: 'Completed', date: '2024-01-15' },
    { id: '#12346', customer: 'Guerschom', amount: '0.0018 BTC', status: 'Pending', date: '2024-01-15' },
    { id: '#12347', customer: 'Pacifique', amount: '0.0032 BTC', status: 'Processing', date: '2024-01-14' },
    { id: '#12348', customer: 'Chacha', amount: '0.0015 BTC', status: 'Completed', date: '2024-01-14' },
  ];

  const menuItems = [
    { id: 'overview', label: 'Overview', icon: Activity },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const StatCard = ({ title, value, change, icon: Icon, color, shadowColor }) => (
    <div className={`bg-white rounded-xl border border-gray-100 p-6 hover-lift animate-fade-in ${shadowColor}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-2 mb-3">{value}</p>
          <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold ${
            change >= 0 
              ? 'bg-green-100 text-green-800' 
              : 'bg-red-100 text-red-800'
          }`}>
            <TrendingUp size={12} className="mr-1" />
            {change >= 0 ? '+' : ''}{change}% from last month
          </div>
        </div>
        <div className={`p-4 rounded-xl ${color} shadow-lg`}>
          <Icon size={28} className="text-white" />
        </div>
      </div>
    </div>
  );

  return (
  <div className="min-h-screen app-page">
      {/* Mobile sidebar overlay */}
      {!isDesktop && sidebarOpen && (
        <div
          className="fixed inset-0 bg-gray-600 bg-opacity-50 z-50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar overlay"
        />
      )}

      {/* Mobile menu panel (dropdown) */}
      {!isDesktop && sidebarOpen && (
        <div className="lg:hidden z-60" style={{ position: 'fixed', top: 72, left: 12, width: 280 }}>
          <div className="bg-white border border-gray-200 rounded-xl shadow-2xl p-2">
            <div className="px-3 py-2 border-b border-gray-100 mb-2">
              <h1 className="text-lg font-bold bg-gradient-to-r from-orange-600 to-orange-500 bg-clip-text text-transparent">BitCart</h1>
            </div>
            <nav>
              {menuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={`m-${item.id}`}
                    onClick={() => {
                      setActiveTab(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center px-4 py-3 text-left rounded-lg mb-1 transition-colors font-medium ${
                      activeTab === item.id
                        ? 'gradient-bg text-white'
                        : 'text-gray-700 hover:bg-orange-50 hover:text-orange-600'
                    }`}
                  >
                    <Icon size={18} className="mr-3" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Main content */}
  <div>
        {/* Header */}
        <header className="bg-white shadow-lg border-b border-gray-200">
          <div className="flex items-center justify-between px-6 py-5">
            <div className="flex items-center space-x-4">
              {/* Mobile menu trigger at far left */}
              <button 
                className="lg:hidden icon-ghost"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open menu"
                title="Menu"
              >
                <Menu size={22} />
              </button>
              {/* Brand with tagline */}
              <div className="mr-1" aria-label="BitCart">
                <div>
                  <span className="text-2xl font-extrabold bg-gradient-to-r from-orange-600 to-orange-500 bg-clip-text text-transparent">BitCart</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">Manage your BitCart store with Bitcoin</p>
              </div>
              
              {/* Desktop navigation */}
              <nav className="nav-desktop" style={{ marginLeft: '2rem' }}>
                <div className="flex items-center space-x-4">
                  {menuItems.map((item) => (
                    <a
                      key={`top-${item.id}`}
                      href="#"
                      onClick={(e) => { e.preventDefault(); setActiveTab(item.id); }}
                      aria-current={activeTab === item.id ? 'page' : undefined}
                      className={`link-tab ${activeTab === item.id ? 'link-active' : ''}`}
                    >
                      {item.label}
                    </a>
                  ))}
                </div>
              </nav>
            </div>

            <div className="flex items-center space-x-4">
              {/* Search icon morphs into the bar */}
              <div
                ref={searchWrapRef}
                className={`search-wrapper ${showSearch ? 'expanded bg-white border border-gray-200 rounded-xl' : 'collapsed'} relative flex items-center`}
                onClick={() => { if (!showSearch) setShowSearch(true); }}
                aria-expanded={showSearch}
              >
                <a
                  href="#"
                  role="button"
                  className="icon-ghost"
                  aria-label={showSearch ? 'Focus search' : 'Open search'}
                  onClick={(e) => {
                    e.preventDefault();
                    if (!showSearch) setShowSearch(true);
                    // focus after expand
                    setTimeout(() => searchInputRef.current?.focus(), 0);
                  }}
                >
                  <Search size={20} />
                </a>
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search products, orders..."
                  className="flex-1 border-0 focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-gray-50 focus:bg-white transition-all"
                  style={{
                    height: '42px',
                    marginRight: showSearch ? '36px' : '0',
                    opacity: showSearch ? 1 : 0,
                    width: showSearch ? '100%' : '0',
                    paddingLeft: '4px',
                    paddingRight: '8px',
                  }}
                  onKeyDown={(e) => { if (e.key === 'Escape') { e.currentTarget.blur(); setShowSearch(false); } }}
                />
                {showSearch && (
                  <a
                    href="#"
                    role="button"
                    className="icon-ghost-sm"
                    aria-label="Clear"
                    onClick={(e) => { e.preventDefault(); if (searchInputRef.current) { searchInputRef.current.value = ''; searchInputRef.current.focus(); } }}
                    style={{ position: 'absolute', right: 4 }}
                  >
                    <X size={16} />
                  </a>
                )}
              </div>
              <a
                href="#"
                role="button"
                className="relative icon-ghost"
                aria-label="Notifications"
                onClick={(e) => e.preventDefault()}
              >
                <Bell size={20} />
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
              </a>
              <PriceTicker />
            </div>
          </div>
        </header>

        {/* Dashboard content */}
        <main className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                  title="Total Sales" 
                  value="2.45 BTC" 
                  change={12.5} 
                  icon={DollarSign}
                  color="gradient-bg-green"
                  shadowColor="shadow-green"
                />
                <StatCard 
                  title="Orders" 
                  value="1,234" 
                  change={8.2} 
                  icon={ShoppingCart}
                  color="gradient-bg-blue"
                  shadowColor="shadow-blue"
                />
                <StatCard 
                  title="Products" 
                  value="567" 
                  change={-2.1} 
                  icon={Package}
                  color="gradient-bg"
                  shadowColor="shadow-orange"
                />
                <StatCard 
                  title="Customers" 
                  value="890" 
                  change={15.3} 
                  icon={Users}
                  color="gradient-bg-purple"
                  shadowColor="shadow-purple"
                />
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="chart-container rounded-xl shadow-lg border border-gray-100 p-6 hover-lift animate-fade-in">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-gray-900">Sales Overview</h3>
                    <div className="flex items-center space-x-2 text-sm text-gray-500">
                      <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                      <span>Bitcoin Revenue</span>
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={salesData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="name" stroke="#64748b" />
                      <YAxis stroke="#64748b" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#fff', 
                          border: 'none', 
                          borderRadius: '12px', 
                          boxShadow: '0 10px 40px rgba(0,0,0,0.1)' 
                        }} 
                      />
                      <Line 
                        type="monotone" 
                        dataKey="bitcoin" 
                        stroke="url(#colorGradient)" 
                        strokeWidth={4} 
                        dot={{ fill: '#f97316', strokeWidth: 2, r: 6 }}
                        activeDot={{ r: 8, fill: '#ea580c' }}
                      />
                      <defs>
                        <linearGradient id="colorGradient" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#f97316" />
                          <stop offset="100%" stopColor="#ea580c" />
                        </linearGradient>
                      </defs>
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="chart-container rounded-xl shadow-lg border border-gray-100 p-6 hover-lift animate-fade-in">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-gray-900">Category Distribution</h3>
                    <div className="text-sm text-gray-500">Total Products: 1,000</div>
                  </div>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                        stroke="none"
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#fff', 
                          border: 'none', 
                          borderRadius: '12px', 
                          boxShadow: '0 10px 40px rgba(0,0,0,0.1)' 
                        }} 
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Recent Orders */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-100 animate-fade-in">
                <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">Recent Orders</h3>
                      <p className="text-sm text-gray-500 mt-1">Latest Bitcoin transactions</p>
                    </div>
                    <button className="btn-primary flex items-center space-x-2 px-6 py-3 text-white rounded-xl font-medium">
                      <Eye size={16} />
                      <span>View All</span>
                    </button>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Order ID</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Customer</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Amount</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Date</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                      {recentOrders.map((order, index) => (
                        <tr key={order.id} className="hover:bg-gradient-to-r hover:from-orange-50 hover:to-transparent transition-all duration-200 animate-fade-in" style={{animationDelay: `${index * 0.1}s`}}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">{order.id}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="w-8 h-8 bg-gradient-to-r from-purple-400 to-purple-600 rounded-full flex items-center justify-center text-white text-xs font-bold mr-3">
                                {order.customer.split(' ').map(n => n[0]).join('')}
                              </div>
                              <span className="text-sm text-gray-900 font-medium">{order.customer}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <Bitcoin size={16} className="text-orange-500 mr-2" />
                              <span className="text-sm text-gray-900 font-bold">{order.amount}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-3 py-1 text-xs font-bold rounded-full ${
                              order.status === 'Completed' ? 'status-completed' :
                              order.status === 'Pending' ? 'status-pending' :
                              'status-processing'
                            }`}>
                              {order.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-medium">{order.date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 animate-fade-in">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Dark Mode</h3>
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-600">Turn on to use the dark theme across BitCart.</p>
                  <button
                    className={`switch ${theme === 'dark' ? 'on' : ''}`}
                    role="switch"
                    aria-checked={theme === 'dark'}
                    aria-label="Toggle dark mode"
                    onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                  >
                    <span className="switch-track" />
                    <span className="switch-thumb" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab !== 'overview' && activeTab !== 'settings' && (
            <div className="bg-gradient-to-br from-white to-gray-50 rounded-xl shadow-lg border border-gray-100 p-12 text-center animate-bounce-in">
              <div className="gradient-bg w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-orange">
                <Package size={32} className="text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">{menuItems.find(item => item.id === activeTab)?.label}</h3>
              <p className="text-gray-600 mb-8 max-w-md mx-auto">This section is coming soon! We're working hard to bring you amazing Bitcoin e-commerce features.</p>
              <button className="btn-primary inline-flex items-center space-x-3 px-8 py-4 text-white rounded-xl font-bold text-lg">
                <Plus size={20} />
                <span>Add New {menuItems.find(item => item.id === activeTab)?.label.slice(0, -1)}</span>
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;