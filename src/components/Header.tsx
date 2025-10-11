'use client'

import { useState } from 'react';
import Link from 'next/link';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const menuItems = [
    { href: '/#inicio', label: 'Inicio' },
    { href: '/#nosotros', label: 'Nosotros' },
    { href: '/#programas', label: 'Programas' },
    { href: '/enrollgements', label: 'Matrículas' },
    { href: '/#contacto', label: 'Contacto' },
  ];

  return (
    <header className="bg-white shadow-lg fixed w-full top-0 z-50">
      <nav className="container mx-auto px-4 py-3">
        <div className="flex justify-between items-center">
          {/* Logo y nombre del colegio */}
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-xl">EP</span>
            </div>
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

          {/* Botón de admisiones */}
          <div className="hidden md:flex">
            <Link
              href="#admisiones"
              className="bg-blue-600 text-white px-6 py-2 rounded-full hover:bg-blue-700 transition-colors duration-300 font-medium"
            >
              Admisiones
            </Link>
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
            <Link
              href="#admisiones"
              onClick={() => setIsMenuOpen(false)}
              className="block py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-300 text-center mt-4"
            >
              Admisiones
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
}