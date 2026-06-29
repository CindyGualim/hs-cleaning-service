import { createBrowserRouter } from 'react-router';
import { createElement } from 'react';
import HomePage from './pages/HomePage';
import AdminDashboard from './pages/AdminDashboard';
import LoginPage from './pages/LoginPage';
import ChangePasswordPage from './pages/ChangePasswordPage';
import { ProtectedRoute } from './components/ProtectedRoute';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: HomePage,
  },
  {
    path: '/login',
    Component: LoginPage,
  },
  {
    path: '/admin/change-password',
    Component: ChangePasswordPage,
  },
  {
    path: '/admin',
    element: createElement(ProtectedRoute, null, createElement(AdminDashboard)),
  },
]);
