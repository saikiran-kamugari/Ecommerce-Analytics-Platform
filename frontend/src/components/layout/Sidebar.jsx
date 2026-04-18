import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  TrendingUp,
  Package,
  Users,
  MapPin,
  X,
  BarChart3,
} from 'lucide-react';
import clsx from 'clsx';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Overview', end: true },
  { to: '/revenue', icon: TrendingUp, label: 'Revenue' },
  { to: '/products', icon: Package, label: 'Products' },
  { to: '/customers', icon: Users, label: 'Customers' },
  { to: '/geo', icon: MapPin, label: 'Geography' },
];

export default function Sidebar({ open, onClose }) {
  return (
    <aside
      className={clsx(
        'fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-surface-200',
        'flex flex-col transition-transform duration-200 ease-in-out',
        'lg:translate-x-0',
        open ? 'translate-x-0' : '-translate-x-full'
      )}
    >
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-surface-200">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center">
            <BarChart3 className="w-4.5 h-4.5 text-white" size={18} />
          </div>
          <div>
            <h1 className="font-display text-sm font-semibold text-surface-900 leading-tight">
              Analytics
            </h1>
            <p className="text-[10px] text-surface-500 leading-tight uppercase tracking-wider">
              E-Commerce
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="lg:hidden p-1 rounded-md hover:bg-surface-100 text-surface-500"
        >
          <X size={18} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <p className="px-3 text-[10px] font-semibold text-surface-400 uppercase tracking-widest mb-2">
          Analytics
        </p>
        {navItems.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onClose}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-surface-600 hover:bg-surface-100 hover:text-surface-900'
              )
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-surface-200">
        <p className="text-[10px] text-surface-400 text-center">
          Serverless Analytics v1.0
        </p>
      </div>
    </aside>
  );
}
