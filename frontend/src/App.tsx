import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { UserRole } from './types';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ClaimsList from './pages/Claims/ClaimsList';
import CreateClaim from './pages/Claims/CreateClaim';
import EditClaim from './pages/Claims/EditClaim';
import ClaimDetails from './pages/Claims/ClaimDetails';
import UsersList from './pages/Users/UsersList';
import CreateUser from './pages/Users/CreateUser';
import EditUser from './pages/Users/EditUser';
import AreasList from './pages/Areas/AreasList';
import CreateArea from './pages/Areas/CreateArea';
import EditArea from './pages/Areas/EditArea';
import ProjectsList from './pages/Projects/ProjectsList';
import CreateProject from './pages/Projects/CreateProject';
import EditProject from './pages/Projects/EditProject';

// Componente de Ruta Protegida
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      <Route element={<Layout />}>
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              {(user?.role === UserRole.CLIENT || user?.role === UserRole.AGENT || user?.role === UserRole.SUPERVISOR) ? <Navigate to="/claims" replace /> : <Dashboard />}
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/claims" 
          element={
            <ProtectedRoute>
              <ClaimsList />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/my-claims" 
          element={
            <ProtectedRoute>
              <ClaimsList onlyMine={true} />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/claims/new" 
          element={
            <ProtectedRoute>
              <CreateClaim />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/claims/edit/:id" 
          element={
            <ProtectedRoute>
              <EditClaim />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/claims/:id" 
          element={
            <ProtectedRoute>
              <ClaimDetails />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/users" 
          element={
            <ProtectedRoute>
              {(user?.role === UserRole.CLIENT || user?.role === UserRole.AGENT) ? <Navigate to="/claims" replace /> : <UsersList />}
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/users/new" 
          element={
            <ProtectedRoute>
              {(user?.role === UserRole.CLIENT || user?.role === UserRole.AGENT) ? <Navigate to="/claims" replace /> : <CreateUser />}
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/users/edit/:id" 
          element={
            <ProtectedRoute>
              {(user?.role === UserRole.CLIENT || user?.role === UserRole.AGENT) ? <Navigate to="/claims" replace /> : <EditUser />}
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/areas" 
          element={
            <ProtectedRoute>
              <AreasList />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/areas/new" 
          element={
            <ProtectedRoute>
              <CreateArea />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/areas/edit/:id" 
          element={
            <ProtectedRoute>
              <EditArea />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/projects" 
          element={
            <ProtectedRoute>
              <ProjectsList />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/projects/new" 
          element={
            <ProtectedRoute>
              {user?.role === UserRole.SUPERVISOR ? <Navigate to="/projects" replace /> : <CreateProject />}
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/projects/edit/:id" 
          element={
            <ProtectedRoute>
              {user?.role === UserRole.SUPERVISOR ? <Navigate to="/projects" replace /> : <EditProject />}
            </ProtectedRoute>
          } 
        />

        <Route path="/" element={<Navigate to={(user?.role === UserRole.CLIENT || user?.role === UserRole.AGENT) ? "/claims" : "/dashboard"} replace />} />

      </Route>
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
