import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Menu, 
  X, 
  Home, 
  Users, 
  Target, 
  Calendar, 
  Settings, 
  Bell, 
  Search,
  ChevronDown,
  LogOut,
  User,
  Award,
  BarChart3,
  Video,
  MessageSquare,
  BookOpen,
  Activity,
  Shield,
  Globe
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import styles from './LayoutEnhanced.module.css';

interface NavigationItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path: string;
  badge?: number;
  requiresAuth?: boolean;
}

const navigationItems: NavigationItem[] = [
  {
    id: 'home',
    label: 'Training',
    icon: <Home size={20} />,
    path: '/app/home'
  },
  {
    id: 'train',
    label: 'Training Hub',
    icon: <Target size={20} />,
    path: '/app/train'
  },
  {
    id: 'fight-iq',
    label: 'Fight IQ',
    icon: <Award size={20} />,
    path: '/app/fight-iq'
  },
  {
    id: 'challenges',
    label: 'Challenges',
    icon: <BarChart3 size={20} />,
    path: '/app/challenges'
  },
  {
    id: 'sensei',
    label: 'Sensei',
    icon: <Users size={20} />,
    path: '/app/sensei',
    requiresAuth: true
  },
  {
    id: 'map',
    label: 'Dojo Map',
    icon: <Globe size={20} />,
    path: '/app/map'
  },
  {
    id: 'mind',
    label: 'Mind',
    icon: <BookOpen size={20} />,
    path: '/app/mind'
  },
  {
    id: 'messages',
    label: 'Messages',
    icon: <MessageSquare size={20} />,
    path: '/app/messages',
    badge: 0 // Will be updated with unread count
  },
  {
    id: 'notifications',
    label: 'Notifications',
    icon: <Bell size={20} />,
    path: '/app/notifications',
    badge: 0
  },
  {
    id: 'profile',
    label: 'Profile',
    icon: <User size={20} />,
    path: '/app/profile'
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: <Settings size={20} />,
    path: '/app/settings'
  }
];

export const LayoutEnhanced: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);

  // Close mobile menus when route changes
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
    setNotificationsOpen(false);
  }, [location.pathname]);

  // Calculate unread counts (mock data for now)
  useEffect(() => {
    // This would come from real API calls
    setUnreadNotifications(3);
    setUnreadMessages(5);
  }, []);

  const handleSignOut = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      navigate('/auth/signin');
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const isActiveRoute = (path: string) => {
    return location.pathname === path;
  };

  const renderMobileNavigation = () => (
    <div className={styles.mobileNavigation}>
      <div className={styles.mobileNavHeader}>
        <div className={styles.mobileNavBrand}>
          <span className={styles.brandLogo}>🥋</span>
          <span className={styles.brandText}>DOJONATION</span>
        </div>
        <button
          className={styles.mobileNavToggle}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
      
      <div className={styles.mobileNavUser}>
        {user ? (
          <div className={styles.mobileUserInfo}>
            <div className={styles.mobileUserAvatar}>
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={profile.full_name}
                  className={styles.mobileAvatarImage}
                />
              ) : (
                <div className={styles.mobileAvatarPlaceholder}>
                  {profile?.current_belt?.charAt(0).toUpperCase() || 'W'}
                </div>
              )}
            </div>
            <div className={styles.mobileUserDetails}>
              <div className={styles.mobileUserName}>{profile?.full_name}</div>
              <div className={styles.mobileUserMeta}>
                <span className={styles.mobileUserBelt}>{profile?.current_belt} Belt</span>
                <span className={styles.mobileUserDojo}>{profile?.dojo_name || 'Independent'}</span>
              </div>
            </div>
            
            <button
              className={styles.mobileSignOutButton}
              onClick={handleSignOut}
            >
              <LogOut size={20} />
            </button>
          </div>
        ) : (
          <div className={styles.mobileAuthButtons}>
            <button
              onClick={() => navigate('/auth/signin')}
              className={styles.mobileAuthButton}
            >
              Sign In
            </button>
            <button
              onClick={() => navigate('/auth/signup/basic')}
              className={styles.mobileAuthButton}
            >
              Sign Up
            </button>
          </div>
        )}
      </div>
    </div>

    {mobileMenuOpen && (
      <div className={styles.mobileNavMenu}>
        <div className={styles.mobileNavMenuContent}>
          {navigationItems.map(item => (
            <Link
              key={item.id}
              to={item.path}
              className={`${styles.mobileNavItem} ${isActiveRoute(item.path) ? styles.active : ''} ${
                item.requiresAuth && !user ? styles.disabled : ''
              }`}
              onClick={() => setMobileMenuOpen(false)}
            >
              <span className={styles.mobileNavIcon}>{item.icon}</span>
              <span className={styles.mobileNavLabel}>{item.label}</span>
              {item.badge && item.badge > 0 && (
                <span className={styles.mobileNavBadge}>{item.badge}</span>
              )}
            </Link>
          ))}
        </div>
      </div>
    )}
  );

  const renderDesktopNavigation = () => (
    <nav className={styles.desktopNavigation}>
      <div className={styles.navBrand}>
        <Link to="/app/home" className={styles.brandLink}>
          <span className={styles.brandLogo}>🥋</span>
          <span className={styles.brandText}>DOJONATION</span>
        </Link>
      </div>
      
      <div className={styles.navItems}>
        {navigationItems.map(item => (
          <Link
            key={item.id}
            to={item.path}
            className={`${styles.navItem} ${isActiveRoute(item.path) ? styles.active : ''} ${
              item.requiresAuth && !user ? styles.disabled : ''
            }`}
            title={item.label}
          >
            <span className={styles.navIcon}>{item.icon}</span>
            <span className={styles.navLabel}>{item.label}</span>
            {item.badge && item.badge > 0 && (
              <span className={styles.navBadge}>{item.badge}</span>
            )}
          </Link>
        ))}
      </div>
      
      <div className={styles.navActions}>
        {/* Notifications */}
        <div className={styles.notificationWrapper}>
          <button
            className={styles.notificationButton}
            onClick={() => setNotificationsOpen(!notificationsOpen)}
          >
            <Bell size={20} />
            {unreadNotifications > 0 && (
              <span className={styles.notificationBadge}>{unreadNotifications}</span>
            )}
          </button>
          
          {notificationsOpen && (
            <div className={styles.notificationDropdown}>
              <div className={styles.notificationHeader}>
                <h3>Notifications</h3>
                <button
                  onClick={() => setNotificationsOpen(false)}
                  className={styles.notificationClose}
                >
                  <X size={18} />
                </button>
              </div>
              
              <div className={styles.notificationList}>
                <div className={styles.notificationItem}>
                  <div className={styles.notificationIcon}>
                    <Activity size={16} />
                  </div>
                  <div className={styles.notificationContent}>
                    <div className={styles.notificationTitle}>New training video</div>
                    <div className={notificationTime}>2h ago</div>
                  </div>
                </div>
                <div className={styles.notificationItem}>
                  <div className={styles.notificationIcon}>
                    <Shield size={16} />
                  </div>
                  <div className={styles.notificationContent}>
                    <div className={styles.notificationTitle}>Belt request approved</div>
                    <div className={styles.notificationTime}>1d ago</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* User Menu */}
        <div className={styles.userMenuWrapper}>
          <button
            className={styles.userMenuButton}
            onClick={() => setUserMenuOpen(!userMenuOpen)}
          >
            <User size={20} />
            <ChevronDown size={16} className={userMenuOpen ? styles.menuIconOpen : ''} />
          </button>
          
          {userMenuOpen && (
            <div className={styles.userMenu}>
              <div className={styles.userMenuHeader}>
                <div className={styles.userInfo}>
                  <div className={styles.userAvatar}>
                    {profile?.avatar_url ? (
                      <img
                        src={profile.avatar_url}
                        alt={profile.full_name}
                        className={styles.userAvatarImage}
                      />
                    ) : (
                      <div className={styles.userAvatarPlaceholder}>
                        {profile?.current_belt?.charAt(0).toUpperCase() || 'W'}
                      </div>
                    )}
                  </div>
                  <div className={styles.userDetails}>
                    <div className={styles.userName}>{profile?.full_name}</div>
                    <div className={styles.userMeta}>
                      <span className={styles.userBelt}>{profile?.current_belt} Belt</span>
                      <span className={styles.userDojo}>{profile?.dojo_name || 'Independent'}</span>
                    </div>
                  </div>
                </div>
                <div className={styles.userMenuActions}>
                  <Link to="/app/profile" className={styles.userMenuLink}>
                    <div className={styles.userMenuAction}>
                      <User size={16} />
                      <span>Profile</span>
                    </div>
                  </Link>
                  <Link to="/app/settings" className={styles.userMenuLink}>
                    <div className={styles.userMenuAction}>
                      <Settings size={16} />
                      <span>Settings</span>
                    </div>
                  </Link>
                  <button
                    onClick={handleSignOut}
                    className={styles.userMenuAction}
                  >
                    <LogOut size={16} />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );

  return (
    <div className={styles.layout}>
      {/* Mobile Navigation */}
      {renderMobileNavigation()}
      
      {/* Desktop Navigation */}
      {renderDesktopNavigation()}
      
      {/* Main Content */}
      <main className={styles.main}>
        {children}
      </main>
    </div>
  );
};
