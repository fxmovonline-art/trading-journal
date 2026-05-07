"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

// Animated Link Component (Aapke original logic ke saath)
const AnimatedNavLink = ({ href, children }: { href: string; children: React.ReactNode }) => {
  return (
    <Link href={href} className="group relative inline-block overflow-hidden h-5 flex items-center text-sm">
      <div className="flex flex-col transition-transform duration-500 ease-out transform group-hover:-translate-y-1/2">
        <span className="text-gray-300">{children}</span>
        <span className="text-white font-medium">{children}</span>
      </div>
    </Link>
  );
};

export function Navbar({ username }: { username?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [headerShapeClass, setHeaderShapeClass] = useState('rounded-full');
  const shapeTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const router = useRouter();

  const toggleMenu = () => setIsOpen(!isOpen);

  const handleLogout = () => {
    document.cookie = 'userId=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    router.push('/login');
  };

  useEffect(() => {
    if (shapeTimeoutRef.current) clearTimeout(shapeTimeoutRef.current);
    if (isOpen) {
      setHeaderShapeClass('rounded-2xl');
    } else {
      shapeTimeoutRef.current = setTimeout(() => {
        setHeaderShapeClass('rounded-full');
      }, 300);
    }
  }, [isOpen]);

  // Trading Style Logo
  const logoElement = (
    <Link href="/" className="flex items-center gap-2">
      <div className="relative w-6 h-6 flex items-center justify-center bg-blue-600 rounded-lg">
        <span className="text-white font-bold text-xs">T</span>
      </div>
      <span className="text-white font-bold text-lg hidden sm:block">
        Journal<span className="text-blue-500">.</span>
      </span>
    </Link>
  );

  const navLinksData = [
    { label: 'Market', href: '#' },
    { label: 'Journal', href: '#' },
    { label: 'Insights', href: '#' },
  ];

  return (
    // Z-index aur backdrop blur dashboard ke liye optimized hai
    <header className={`fixed top-2 sm:top-4 left-2 sm:left-4 lg:left-40 z-50
                       flex flex-col items-center
               px-4 sm:px-6 py-2.5 backdrop-blur-md
                       ${headerShapeClass}
                       border border-white/10 bg-[#121212]/70
               w-[calc(100%-1rem)] sm:w-[calc(100%-2rem)] lg:w-[calc(100%-20rem)] max-w-5xl
                       transition-all duration-300`}>

      <div className="flex items-center justify-between w-full">
        {/* Logo Section */}
        <div className="flex items-center">
           {logoElement}
        </div>

        {/* Desktop Links */}
        <nav className="hidden md:flex items-center space-x-8">
          {navLinksData.map((link) => (
            <AnimatedNavLink key={link.label} href={link.href}>
              {link.label}
            </AnimatedNavLink>
          ))}
        </nav>

        {/* User Info / Profile Section */}
        <div className="hidden sm:flex items-center gap-4">
          <div className="flex flex-col items-end">
            <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Trader</span>
            <span className="text-sm text-gray-200 font-medium capitalize">{username || 'Guest'}</span>
          </div>
          
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 border border-white/20 flex items-center justify-center text-xs font-bold text-white shadow-lg">
            {username?.charAt(0).toUpperCase() || 'U'}
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-full border border-red-500/30 px-3 py-1 text-xs font-bold text-red-300 hover:bg-red-500/10 transition-colors"
          >
            Logout
          </button>
        </div>

        {/* Mobile Toggle */}
        <button className="md:hidden text-gray-300" onClick={toggleMenu}>
          {isOpen ? (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
          )}
        </button>
      </div>

      {/* Mobile Menu */}
      <div className={`md:hidden flex flex-col items-center w-full transition-all duration-300 overflow-hidden
                       ${isOpen ? 'max-h-64 opacity-100 pt-6' : 'max-h-0 opacity-0 pointer-events-none'}`}>
        <nav className="flex flex-col items-center space-y-4 w-full">
          {navLinksData.map((link) => (
            <Link key={link.label} href={link.href} className="text-gray-300 hover:text-white text-lg transition-colors">
              {link.label}
            </Link>
          ))}
          <div className="pt-4 border-t border-white/10 w-full text-center">
             <span className="text-blue-400 font-medium">{username}</span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-2 rounded-full border border-red-500/30 px-4 py-2 text-sm font-bold text-red-300 hover:bg-red-500/10 transition-colors"
          >
            Logout
          </button>
        </nav>
      </div>
    </header>
  );
}