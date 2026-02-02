'use client'
import { useNavigate } from 'react-router-dom';
import OrdersView from '../../../../components/forms/OrdersView';

const DashboardPage = () => {
  const navigate = useNavigate();

  const handleNavigation = (path) => {
    navigate(`/${path}`);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <OrdersView onNavigate={handleNavigation} />
    </div>
  );
};

export default DashboardPage;