import React, { useState } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './Notifications/NotificationBell';
import Logo from './Logo';

const Layout: React.FC = () => {
  const { isAuthenticated, logout, user } = useAuth();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  if (!isAuthenticated) {
      return <Navigate to="/login" replace />;
  }

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', backgroundColor: '#F3F4F6' }}>
      <Sidebar onLogout={logout} user={user} isCollapsed={isSidebarCollapsed} />
      
      <main style={{ 
          flex: 1, 
          marginLeft: isSidebarCollapsed ? '0' : '260px', // Ancho de la barra lateral
          display: 'flex',
          flexDirection: 'column',
          transition: 'margin-left 0.3s ease',
          height: '100vh',
          overflow: 'hidden'
      }}>
        {/* Encabezado superior para notificaciones */}
        <header style={{ 
            backgroundColor: 'white', 
            borderBottom: '1px solid #E5E7EB', 
            padding: '1rem 2rem', 
            display: 'flex', 
            justifyContent: 'space-between',
            alignItems: 'center',
            flexShrink: 0
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
               <button 
                  onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                  style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '1.5rem',
                      color: '#4B5563',
                      display: 'flex',
                      alignItems: 'center',
                      padding: '0.25rem'
                  }}
               >
                   ☰
               </button>
               <Logo />
            </div>
            <NotificationBell />
        </header>

        <div style={{ padding: '2rem', overflowY: 'auto', flex: 1 }}>
            <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                <Outlet />
            </div>
        </div>
      </main>
    </div>
  );
};

export default Layout;

