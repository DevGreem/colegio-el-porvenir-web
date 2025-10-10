import Link from 'next/link';

export default function Programs() {
  const programs = [
    {
      id: 1,
      title: 'Preescolar',
      ageRange: '3 - 5 años',
      description: 'Programa integral de primera infancia que estimula el desarrollo cognitivo, social y emocional a través del juego y la exploración.',
      features: [
        'Desarrollo de habilidades básicas',
        'Estimulación temprana',
        'Preparación para primaria',
        'Actividades lúdicas'
      ],
      color: 'from-pink-400 to-pink-600',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      )
    },
    {
      id: 2,
      title: 'Básica Primaria',
      ageRange: '6 - 10 años',
      description: 'Educación fundamental que desarrolla competencias básicas en lectura, escritura, matemáticas y ciencias, fortaleciendo valores y habilidades sociales.',
      features: [
        'Competencias fundamentales',
        'Pensamiento crítico',
        'Trabajo colaborativo',
        'Formación en valores'
      ],
      color: 'from-blue-400 to-blue-600',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      )
    },
    {
      id: 3,
      title: 'Básica Secundaria',
      ageRange: '11 - 14 años',
      description: 'Formación integral que profundiza en las áreas del conocimiento, desarrolla habilidades investigativas y prepara para la educación media.',
      features: [
        'Profundización académica',
        'Investigación escolar',
        'Orientación vocacional',
        'Liderazgo estudiantil'
      ],
      color: 'from-green-400 to-green-600',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
      )
    },
    {
      id: 4,
      title: 'Educación Media',
      ageRange: '15 - 17 años',
      description: 'Preparación especializada para la educación superior y el mundo laboral, con énfasis en áreas específicas según los intereses del estudiante.',
      features: [
        'Preparación universitaria',
        'Énfasis académicos',
        'Proyectos de grado',
        'Orientación profesional'
      ],
      color: 'from-purple-400 to-purple-600',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
        </svg>
      )
    }
  ];

  return (
    <section id="programas" className="py-20 bg-white">
      <div className="container mx-auto px-4">
        {/* Título de la sección */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
            Nuestros Programas Educativos
          </h2>
          <div className="w-24 h-1 bg-blue-600 mx-auto mb-6"></div>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Ofrecemos una formación integral desde preescolar hasta educación media, 
            adaptándonos a las necesidades de cada etapa del desarrollo
          </p>
        </div>

        {/* Grid de programas */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {programs.map((program) => (
            <div
              key={program.id}
              className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group hover:-translate-y-2"
            >
              {/* Header del card */}
              <div className={`bg-gradient-to-r ${program.color} p-6 text-white`}>
                <div className="flex items-center justify-center w-16 h-16 bg-white bg-opacity-20 rounded-full mx-auto mb-4">
                  {program.icon}
                </div>
                <h3 className="text-2xl font-bold text-center mb-2">{program.title}</h3>
                <p className="text-center text-sm opacity-90">{program.ageRange}</p>
              </div>

              {/* Contenido del card */}
              <div className="p-6">
                <p className="text-gray-600 mb-6 leading-relaxed">
                  {program.description}
                </p>

                {/* Características */}
                <div className="space-y-2 mb-6">
                  {program.features.map((feature, index) => (
                    <div key={index} className="flex items-center text-sm text-gray-600">
                      <svg className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      {feature}
                    </div>
                  ))}
                </div>

                {/* Botón */}
                <Link
                  href={`#contacto`}
                  className="block w-full text-center bg-gray-100 hover:bg-gray-200 text-gray-800 py-3 rounded-lg font-medium transition-colors duration-300"
                >
                  Más Información
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Información adicional */}
        <div className="bg-gray-50 rounded-2xl p-8 md:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <h3 className="text-3xl font-bold text-gray-800 mb-6">
                ¿Por qué elegir nuestros programas?
              </h3>
              <div className="space-y-4">
                <div className="flex items-start">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center mt-1 mr-4 flex-shrink-0">
                    <span className="text-blue-600 text-sm font-bold">1</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-1">Metodología Innovadora</h4>
                    <p className="text-gray-600">Combinamos enfoques tradicionales con tecnología educativa de vanguardia.</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center mt-1 mr-4 flex-shrink-0">
                    <span className="text-blue-600 text-sm font-bold">2</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-1">Atención Personalizada</h4>
                    <p className="text-gray-600">Grupos reducidos que permiten un seguimiento individual de cada estudiante.</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center mt-1 mr-4 flex-shrink-0">
                    <span className="text-blue-600 text-sm font-bold">3</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-1">Formación Integral</h4>
                    <p className="text-gray-600">Desarrollo académico, emocional, social y ético en todas las etapas educativas.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Placeholder para imagen */}
            <div className="relative">
              <div className="bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg h-80 flex items-center justify-center shadow-lg">
                <div className="text-center text-blue-600">
                  <svg className="w-24 h-24 mx-auto mb-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a4 4 0 00-3.446 6.032l-.156.156a.5.5 0 00.708.708l.156-.156A4 4 0 1011 5z" clipRule="evenodd" />
                  </svg>
                  <p className="text-lg font-medium">Estudiantes Aprendiendo</p>
                  <p className="text-sm opacity-75">(Agregar imagen aquí)</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}