"use client";
import Link from 'next/link';

export default function Sidebar() {
  const menuItems = [
    { name: 'Overview', icon: '📊', href: '#' },
    { name: 'Trade Journal', icon: '📓', href: '#' },
    { name: 'Market Analysis', icon: '📈', href: '#' },
    { name: 'Settings', icon: '⚙️', href: '#' },
  ];

  return (
    <aside className="fixed left-4 top-24 z-40 w-60 h-[calc(100vh-120px)] transition-transform border border-white/10 bg-[#121212]/70 backdrop-blur-md rounded-3xl hidden lg:block">
      <div className="h-full px-4 py-6 overflow-y-auto">
        <div className="mb-8 px-2 text-[10px] uppercase tracking-[0.2em] text-gray-500 font-bold">
          Menu
        </div>
        <ul className="space-y-3 font-medium">
          {menuItems.map((item) => (
            <li key={item.name}>
              <Link href={item.href} className="flex items-center p-3 text-gray-300 rounded-2xl hover:bg-white/5 hover:text-white transition-all group">
                <span className="text-xl group-hover:scale-110 transition-transform">{item.icon}</span>
                <span className="ms-3 text-sm">{item.name}</span>
              </Link>
            </li>
          ))}
        </ul>

        {/* Trade Status Mini Card */}
        <div className="mt-10 p-4 rounded-2xl bg-gradient-to-br from-blue-600/20 to-purple-600/20 border border-white/5">
          <p className="text-[10px] text-blue-400 font-bold uppercase tracking-wider">Trading Status</p>
          <p className="text-xs text-gray-300 mt-1">Market is Open</p>
          <div className="w-full bg-white/10 h-1.5 rounded-full mt-2">
            <div className="bg-blue-500 h-1.5 rounded-full w-[70%]"></div>
          </div>
        </div>
      </div>
    </aside>
  );
}