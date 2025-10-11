"use client";

import PHPApi from '@/utils/PHPApi';
import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function Hero() {
    const [studentsCount, setStudentsCount] = useState(0);

    useEffect(() => {
         
        async function fetchData() {

            const response = await PHPApi.get('users', { type: 'Student' })

            setStudentsCount(response.length);
        }

        fetchData();
    }, []);

    return (
        <section
        id="inicio"
        className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 overflow-hidden"
        >
            {/* Patrón de fondo decorativo */}
            <div className="absolute inset-0 opacity-10">
                <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-white rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
                <div className="absolute top-3/4 right-1/4 w-96 h-96 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl animate-pulse delay-1000"></div>
                <div className="absolute bottom-1/4 left-1/3 w-80 h-80 bg-indigo-300 rounded-full mix-blend-multiply filter blur-xl animate-pulse delay-2000"></div>
            </div>

            {/* Contenido principal */}
            <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
                <h1 className="text-5xl md:text-6xl font-bold mb-6 animate-fade-in">
                Bienvenidos a
                <span className="block text-yellow-300 mt-2">Colegio El Porvenir</span>
                </h1>
                
                <p className="text-xl md:text-2xl mb-8 opacity-90 animate-fade-in-delay">
                Formando líderes del mañana con educación de calidad, 
                valores sólidos y una visión hacia el futuro
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-fade-in-delay-2">
                <Link
                    href="#programas"
                    className="bg-yellow-400 text-blue-800 px-8 py-4 rounded-full font-bold text-lg hover:bg-yellow-300 transform hover:scale-105 transition-all duration-300 shadow-lg"
                >
                    Conoce Nuestros Programas
                </Link>
                <Link
                    href="#nosotros"
                    className="border-2 border-white text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-white hover:text-blue-800 transform hover:scale-105 transition-all duration-300"
                >
                    Más Información
                </Link>
                </div>

                {/* Estadísticas destacadas */}
                <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 animate-fade-in-delay-3">
                <div className="text-center">
                    <div className="text-4xl font-bold text-yellow-300 mb-2">+25</div>
                    <div className="text-lg opacity-90">Años de Experiencia</div>
                </div>
                <div className="text-center">
                    <div className="text-4xl font-bold text-yellow-300 mb-2">
                        {Math.floor(studentsCount)}
                    </div>

                    <div className="text-lg opacity-90">Estudiantes Activos</div>
                </div>
                <div className="text-center">
                    <div className="text-4xl font-bold text-yellow-300 mb-2">99%</div>
                    <div className="text-lg opacity-90">Satisfacción Familiar</div>
                </div>
                </div>
            </div>

            {/* Flecha hacia abajo */}
            <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
                <Link href="#nosotros" className="text-white opacity-70 hover:opacity-100 transition-opacity">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                </svg>
                </Link>
            </div>
        </section>
    );
}