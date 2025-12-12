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

  let menuItems: { path: string; label: string; icon: string }[] = [];

  if (user?.role !== UserRole.CLIENT && user?.role !== UserRole.AGENT && user?.role !== UserRole.SUPERVISOR) {
    menuItems.push({ path: '/dashboard', label: 'Dashboard', icon: '📊' });
  }

  menuItems.push({ path: '/claims', label: 'Reclamos', icon: '📋' });

  if (user?.role !== UserRole.CLIENT) {
      menuItems.push({ path: '/my-claims', label: 'Reclamos Asignados', icon: '📥' });
  }

  // Client only sees Dashboard (removed) and Claims.
  // Others see Clients (as Users with role Client).
  if (user?.role !== UserRole.CLIENT && user?.role !== UserRole.AGENT) {
      menuItems.push(
          { path: '/users', label: 'Usuarios', icon: '👥' },
      );
  }

  // Everyone sees Projects
  menuItems.push({ path: '/projects', label: 'Proyectos', icon: '🚀' });

  // Admin and Supervisor see Areas
  if (user?.role === UserRole.ADMIN || user?.role === UserRole.SUPERVISOR) {
      menuItems.push(
          { path: '/areas', label: 'Áreas', icon: '🗺️' }
      );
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
