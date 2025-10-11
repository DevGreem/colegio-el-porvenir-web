import Image from 'next/image';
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
      color: 'from-pink-400 to-pink-600'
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
      color: 'from-blue-400 to-blue-600'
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
      color: 'from-green-400 to-green-600'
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
      color: 'from-purple-400 to-purple-600'
    }
  ];

  const programReasons = [
    {
      id: 1,
      title: 'Metodología Innovadora',
      description:
        'Combinamos enfoques tradicionales con tecnología educativa de vanguardia.',
    },
    {
      id: 2,
      title: 'Atención Personalizada',
      description:
        'Grupos reducidos que permiten un seguimiento individual de cada estudiante.',
    },
    {
      id: 3,
      title: 'Formación Integral',
      description:
        'Desarrollo académico, emocional, social y ético en todas las etapas educativas.',
    },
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
                {programReasons.map((reason) => (
                  <div key={reason.id} className="flex items-start">
                    <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center mt-1 mr-4 flex-shrink-0">
                      <span className="text-blue-600 text-sm font-bold">{reason.id}</span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800 mb-1">{reason.title}</h4>
                      <p className="text-gray-600">{reason.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Placeholder para imagen */}
            <div className="relative">
              <Image
                  src="/students.png"
                  alt="Imagen de estudiantes"
                  width={600}
                  height={400}
                  className="rounded-lg shadow-md"
                  priority
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}