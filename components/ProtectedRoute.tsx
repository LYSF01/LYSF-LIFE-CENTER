
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSalon } from '../store/SalonContext';
import { UserRole } from '../types';
import { ShieldAlert } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { currentRole, isAuthenticated, isRoleSynced } = useSalon();

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  if (!isRoleSynced) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-slate-900 text-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-xl font-medium">Yetki kontrol ediliyor...</p>
        </div>
      </div>
    );
  }

  if (!currentRole || !allowedRoles.includes(currentRole as UserRole)) {
    return (
      <div className="flex flex-col items-center justify-center py-40 text-center space-y-6">
         <div className="w-24 h-24 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center animate-bounce">
           <ShieldAlert size={64}/>
         </div>
         <h2 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">Erişim Reddedildi</h2>
         <p className="text-slate-400 font-bold max-w-sm">
           Bu bölüme erişmek için gerekli yetkiye sahip değilsiniz. Lütfen sistem yöneticisi ile iletişime geçin.
         </p>
      </div>
    );
  }

  return <>{children}</>;
};
