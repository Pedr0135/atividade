import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import LoginPage from './pages/Auth/LoginPage';
import RegisterPage from './pages/Auth/RegisterPage';
import HomePage from './pages/Home/HomePage';
import DashboardPage from './pages/Dashboard/DashboardPage';
import ProductsPage from './pages/Ecommerce/ProductsPage';
import OrdersPage from './pages/Ecommerce/OrdersPage';
import CustomersPage from './pages/Ecommerce/CustomersPage';
import PayrollPage from './pages/Payroll/PayrollPage';
import PortfolioPage from './pages/Portfolio/PortfolioPage';
import AdminPage from './pages/Admin/AdminPage';
import PrivateRoute from './routes/PrivateRoute';
import { ROLES } from './config/roles';

export default function App() {
  const { i18n } = useTranslation();

  useEffect(() => {
    document.documentElement.lang = i18n.language;
  }, [i18n.language]);

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/admin/login" element={<LoginPage adminMode />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/portfolio" element={<PortfolioPage />} />

      <Route element={<PrivateRoute requiredRole={ROLES.admin} />}>
        <Route path="/admin" element={<AdminPage />} />
      </Route>

      <Route element={<PrivateRoute />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/ecommerce/products" element={<ProductsPage />} />
        <Route path="/ecommerce/orders" element={<OrdersPage />} />
        <Route path="/ecommerce/customers" element={<CustomersPage />} />
        <Route path="/payroll" element={<PayrollPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
