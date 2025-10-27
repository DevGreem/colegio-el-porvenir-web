'use client'

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Logo from './Logo';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const router = useRouter();
  const { isAuthenticated, user, logout } = useAuth();

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const scheduleHref = isAuthenticated ? '/schedules' : '/login';

  const menuItems = [
    { href: '/#inicio', label: 'Inicio' },
    { href: '/#nosotros', label: 'Nosotros' },
    { href: '/#programas', label: 'Programas' },
    { href: '/enrollgements', label: 'Matrículas' },
    { href: scheduleHref, label: 'Horarios' },
    { href: '#contacto', label: 'Contacto' },
  ];

  const handleLogout = () => {
    logout();
    setIsMenuOpen(false);
    router.push('/');
  };

  return (
    <header className="bg-white shadow-lg fixed w-full top-0 z-50">
      <nav className="container mx-auto px-4 py-3">
        <div className="flex justify-between items-center">
          {/* Logo y nombre del colegio */}
          <div className="flex items-center space-x-3">
            <Logo/>

            <div className="flex flex-col">
              <h1 className="text-xl font-bold text-blue-800">Colegio El Porvenir</h1>
              <span className="text-sm text-gray-600">Educación para el futuro</span>
            </div>
          </div>

          {/* Menú desktop */}
          <div className="hidden md:flex space-x-8">
            {menuItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-gray-700 hover:text-blue-600 font-medium transition-colors duration-300"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <span className="hidden lg:inline-block">{user?.email}</span>
                <button
                  onClick={handleLogout}
                  className="rounded-full border border-blue-600 px-5 py-2 font-medium text-blue-600 transition-colors duration-300 hover:bg-blue-50"
                >
                  Cerrar sesión
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="rounded-full border border-blue-600 px-5 py-2 font-medium text-blue-600 transition-colors duration-300 hover:bg-blue-50"
              >
                Iniciar sesión
              </Link>
            )}
          </div>

          {/* Botón hamburguesa para móvil */}
          <button
            onClick={toggleMenu}
            className="md:hidden flex flex-col space-y-1 p-2"
            aria-label="Menú"
          >
            <span
              className={`block w-6 h-0.5 bg-gray-700 transition-transform duration-300 ${
                isMenuOpen ? 'rotate-45 translate-y-2' : ''
              }`}
            />
            <span
              className={`block w-6 h-0.5 bg-gray-700 transition-opacity duration-300 ${
                isMenuOpen ? 'opacity-0' : ''
              }`}
            />
            <span
              className={`block w-6 h-0.5 bg-gray-700 transition-transform duration-300 ${
                isMenuOpen ? '-rotate-45 -translate-y-2' : ''
              }`}
            />
          </button>
        </div>

        {/* Menú móvil */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ${
            isMenuOpen ? 'max-h-64 opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          <div className="pt-4 pb-2 space-y-2">
            {menuItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsMenuOpen(false)}
                className="block py-2 px-4 text-gray-700 hover:text-blue-600 hover:bg-gray-50 rounded-md transition-colors duration-300"
              >
                {item.label}
              </Link>
            ))}
            {isAuthenticated ? (
              <button
                onClick={handleLogout}
                className="block w-full py-2 px-4 text-blue-600 border border-blue-100 bg-blue-50 rounded-md font-medium hover:bg-blue-100 transition-colors duration-300 text-center"
              >
                Cerrar sesión
              </button>
            ) : (
              <Link
                href="/login"
                onClick={() => setIsMenuOpen(false)}
                className="block py-2 px-4 text-blue-600 border border-blue-100 bg-blue-50 rounded-md font-medium hover:bg-blue-100 transition-colors duration-300 text-center"
              >
                Iniciar sesión
              </Link>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}