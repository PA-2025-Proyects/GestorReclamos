import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ClaimsList from './pages/Claims/ClaimsList';
import CreateClaim from './pages/Claims/CreateClaim';
import EditClaim from './pages/Claims/EditClaim';
import ClaimDetails from './pages/Claims/ClaimDetails';
import ClientsList from './pages/Clients/ClientsList';
import CreateClient from './pages/Clients/CreateClient';
import EditClient from './pages/Clients/EditClient';
import UsersList from './pages/Users/UsersList';
import CreateUser from './pages/Users/CreateUser';
import EditUser from './pages/Users/EditUser';
import AreasList from './pages/Areas/AreasList';
import CreateArea from './pages/Areas/CreateArea';
import EditArea from './pages/Areas/EditArea';
import ProjectsList from './pages/Projects/ProjectsList';
import CreateProject from './pages/Projects/CreateProject';
import EditProject from './pages/Projects/EditProject';

// Protected Route Component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      
      <Route element={<Layout />}>
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <Dashboard />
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
          path="/clients" 
          element={
            <ProtectedRoute>
              <ClientsList />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/clients/new" 
          element={
            <ProtectedRoute>
              <CreateClient />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/clients/edit/:id" 
          element={
            <ProtectedRoute>
              <EditClient />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/users" 
          element={
            <ProtectedRoute>
              <UsersList />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/users/new" 
          element={
            <ProtectedRoute>
              <CreateUser />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/users/edit/:id" 
          element={
            <ProtectedRoute>
              <EditUser />
            </ProtectedRoute>
          } 
        />

        <Route path="/" element={<Navigate to="/dashboard" replace />} 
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
              <CreateProject />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/projects/edit/:id" 
          element={
            <ProtectedRoute>
              <EditProject />
            </ProtectedRoute>
          } 
        />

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
