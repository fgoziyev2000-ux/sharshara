import { Outlet } from 'react-router-dom';
import CustomerHeader from './parts/CustomerHeader';
import CustomerFooter from './parts/CustomerFooter';

export default function CustomerLayout() {
  return (
    <>
      <CustomerHeader />
      <Outlet />
      <CustomerFooter />
    </>
  );
}
