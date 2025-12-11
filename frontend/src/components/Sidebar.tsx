import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import Logo from './Logo';
import { UserRole } from '../types';

interface SidebarProps {
    onLogout: () => void;
    user: any;
    isCollapsed: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ onLogout, user, isCollapsed }) => {
  const location = useLocation();

  const menuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/claims', label: 'Reclamos', icon: '📋' },
    { path: '/clients', label: 'Clientes', icon: '🏢' },
    { path: '/projects', label: 'Proyectos', icon: '🚀' },
    { path: '/users', label: 'Usuarios', icon: '👥' },
  ];

  // Add Areas only for Admin
  if (user?.role === UserRole.ADMIN) {
      // Insert Areas before Reports or at the end? Let's put it after Users.
      const usersIndex = menuItems.findIndex(item => item.path === '/users');
      if (usersIndex !== -1) {
          menuItems.splice(usersIndex + 1, 0, { path: '/areas', label: 'Áreas', icon: '🗺️' });
      } else {
          menuItems.push({ path: '/areas', label: 'Áreas', icon: '🗺️' });
      }
  }

  const isActive = (path: string) => location.pathname.startsWith(path);

  return (
    <div style={{ 
        width: isCollapsed ? '0' : '260px', 
        backgroundColor: '#1F2937', // Gray-800
        color: 'white',
        display: 'flex', 
        flexDirection: 'column',
        height: '100vh',
        position: 'fixed',
        left: 0,
        top: 0,
        transition: 'width 0.3s ease',
        overflow: 'hidden',
        whiteSpace: 'nowrap'
    }}>
      {/* Logo removed from here as it is in the header */}
      {/* Removed empty space div */}

      <div style={{ padding: '1rem' }}>
          <div style={{ 
              marginBottom: '1rem', 
              padding: '0.5rem', 
              backgroundColor: '#374151', 
              borderRadius: '0.375rem', 
              fontSize: '0.875rem',
              display: 'block'
          }}>
              <div style={{ fontWeight: 'bold' }}>{user?.name || 'Usuario'}</div>
              <div style={{ fontSize: '0.75rem', color: '#9CA3AF' }}>{user?.email}</div>
              <div style={{ fontSize: '0.75rem', color: '#60A5FA', marginTop: '0.25rem', textTransform: 'capitalize' }}>{user?.role}</div>
          </div>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {menuItems.map((item) => (
                <Link
                    key={item.path}
                    to={item.path}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-start',
                        gap: '0.75rem',
                        padding: '0.75rem 1rem',
                        textDecoration: 'none',
                        color: isActive(item.path) ? 'white' : '#9CA3AF',
                        backgroundColor: isActive(item.path) ? '#374151' : 'transparent',
                        borderRadius: '0.375rem',
                        transition: 'all 0.2s',
                        fontWeight: isActive(item.path) ? '600' : '400'
                    }}
                >
                    <span style={{ fontSize: '1.25rem' }}>{item.icon}</span>
                    <span>{item.label}</span>
                </Link>
            ))}
          </nav>
      </div>

      <div style={{ marginTop: 'auto', padding: '1rem', borderTop: '1px solid #374151' }}>
        <button
            onClick={onLogout}
            style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-start',
                gap: '0.75rem',
                padding: '0.75rem 1rem',
                backgroundColor: 'transparent',
                border: 'none',
                color: '#EF4444',
                cursor: 'pointer',
                borderRadius: '0.375rem',
                transition: 'background-color 0.2s',
                textAlign: 'left',
                fontSize: '1rem'
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#374151'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
        >
            <span style={{ fontSize: '1.25rem' }}>🚪</span>
            <span>Cerrar Sesión</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
