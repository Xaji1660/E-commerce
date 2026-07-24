import { NavLink } from 'react-router-dom';
import { Image, Sparkles } from 'lucide-react';

export default function Header() {
  return (
    <header className="sticky top-0 z-10 bg-white/40 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5 py-3">
          <div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center shadow-sm">
            <Image className="w-4.5 h-4.5 text-white" />
          </div>
          <h1 className="text-base font-semibold text-gray-800 tracking-tight">
            电商工具集
          </h1>
        </div>

        <nav className="flex items-center gap-1">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-all
              ${isActive
                ? 'bg-orange-50 text-orange-600'
                : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
              }`
            }
          >
            <Image className="w-4 h-4" />
            批量重命名
          </NavLink>
          <NavLink
            to="/poster"
            className={({ isActive }) =>
              `flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-all
              ${isActive
                ? 'bg-orange-50 text-orange-600'
                : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
              }`
            }
          >
            <Sparkles className="w-4 h-4" />
            生成海报
          </NavLink>
        </nav>
      </div>
    </header>
  );
}