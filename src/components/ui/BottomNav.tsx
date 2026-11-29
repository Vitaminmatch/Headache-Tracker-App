import { NavLink } from 'react-router-dom';
import { Home, Calendar, BarChart3, Settings } from 'lucide-react';

const items = [
  { to: '/dashboard', label: 'ホーム', icon: Home },
  { to: '/calendar', label: 'カレンダー', icon: Calendar },
  { to: '/analytics', label: 'グラフ', icon: BarChart3 },
  { to: '/settings', label: '設定', icon: Settings },
];

export function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-30">
      <div className="max-w-2xl mx-auto flex">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex-1 flex flex-col items-center gap-0.5 py-2 transition ${
                  isActive ? 'text-teal-700' : 'text-slate-400 hover:text-slate-600'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
