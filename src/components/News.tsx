import Link from 'next/link';

export default function News() {
  const newsItems = [
    {
      id: 1,
      title: 'Inicio del Año Escolar 2025',
      date: '15 de Enero, 2025',
      category: 'Anuncio',
      excerpt: 'Te damos la bienvenida al nuevo año escolar. Conoce las fechas importantes y los nuevos protocolos de ingreso.',
      image: 'inicio-año',
      categoryColor: 'bg-blue-100 text-blue-800'
    },
    {
      id: 2,
      title: 'Feria de Ciencias 2024 - Ganadores',
      date: '28 de Noviembre, 2024',
      category: 'Evento',
      excerpt: 'Celebramos los proyectos ganadores de nuestra feria de ciencias anual. Felicitaciones a todos los participantes.',
      image: 'feria-ciencias',
      categoryColor: 'bg-green-100 text-green-800'
    },
    {
      id: 3,
      title: 'Proceso de Admisiones 2025',
      date: '20 de Noviembre, 2024',
      category: 'Admisiones',
      excerpt: 'Ya están abiertas las inscripciones para el próximo año escolar. Conoce los requisitos y fechas importantes.',
      image: 'admisiones',
      categoryColor: 'bg-purple-100 text-purple-800'
    },
    {
      id: 4,
      title: 'Celebración del Día del Maestro',
      date: '15 de Mayo, 2024',
      category: 'Celebración',
      excerpt: 'Reconocemos la labor excepcional de nuestros educadores en su día especial con actividades y reconocimientos.',
      image: 'dia-maestro',
      categoryColor: 'bg-yellow-100 text-yellow-800'
    },
    {
      id: 5,
      title: 'Torneo Intercolegial de Deportes',
      date: '10 de Abril, 2024',
      category: 'Deportes',
      excerpt: 'Nuestros equipos participan en el torneo intercolegial regional. ¡Apoyemos a nuestros atletas!',
      image: 'torneo-deportes',
      categoryColor: 'bg-red-100 text-red-800'
    },
    {
      id: 6,
      title: 'Graduación Bachilleres 2024',
      date: '25 de Noviembre, 2024',
      category: 'Graduación',
      excerpt: 'Ceremonia de graduación de nuestros bachilleres promoción 2024. Un momento especial para toda la comunidad.',
      image: 'graduacion',
      categoryColor: 'bg-indigo-100 text-indigo-800'
    }
  ];

  const recentNews = newsItems.slice(0, 3);
  const olderNews = newsItems.slice(3);

  return (
    <section id="noticias" className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        {/* Título de la sección */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
            Noticias y Anuncios
          </h2>
          <div className="w-24 h-1 bg-blue-600 mx-auto mb-6"></div>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Mantente informado sobre las últimas novedades, eventos y logros de nuestra comunidad educativa
          </p>
        </div>

        {/* Noticias destacadas */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {recentNews.map((news) => (
            <article
              key={news.id}
              className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group hover:-translate-y-1"
            >
              {/* Imagen placeholder */}
              <div className="relative h-48 bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center">
                <div className="text-center text-blue-600">
                  <svg className="w-16 h-16 mx-auto mb-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                  </svg>
                  <p className="text-sm font-medium">{news.image}</p>
                </div>
                {/* Categoría */}
                <div className="absolute top-4 left-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${news.categoryColor}`}>
                    {news.category}
                  </span>
                </div>
              </div>

              {/* Contenido */}
              <div className="p-6">
                <div className="flex items-center text-sm text-gray-500 mb-3">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  {news.date}
                </div>

                <h3 className="text-xl font-bold text-gray-800 mb-3 group-hover:text-blue-600 transition-colors">
                  {news.title}
                </h3>

                <p className="text-gray-600 mb-4 leading-relaxed">
                  {news.excerpt}
                </p>

                <Link
                  href={`#noticia-${news.id}`}
                  className="inline-flex items-center text-blue-600 hover:text-blue-800 font-medium transition-colors"
                >
                  Leer más
                  <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            </article>
          ))}
        </div>

        {/* Noticias anteriores */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h3 className="text-2xl font-bold text-gray-800 mb-6">Noticias Anteriores</h3>
          <div className="space-y-6">
            {olderNews.map((news) => (
              <div
                key={news.id}
                className="flex flex-col md:flex-row gap-6 p-6 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors"
              >
                {/* Imagen pequeña */}
                <div className="w-full md:w-32 h-32 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center flex-shrink-0">
                  <div className="text-center text-gray-500">
                    <svg className="w-8 h-8 mx-auto mb-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                    </svg>
                    <p className="text-xs">{news.image}</p>
                  </div>
                </div>

                {/* Contenido */}
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${news.categoryColor}`}>
                      {news.category}
                    </span>
                    <span className="text-sm text-gray-500">{news.date}</span>
                  </div>

                  <h4 className="text-lg font-semibold text-gray-800 mb-2 hover:text-blue-600 transition-colors">
                    {news.title}
                  </h4>

                  <p className="text-gray-600 mb-3">
                    {news.excerpt}
                  </p>

                  <Link
                    href={`#noticia-${news.id}`}
                    className="inline-flex items-center text-blue-600 hover:text-blue-800 text-sm font-medium transition-colors"
                  >
                    Leer más
                    <svg className="w-3 h-3 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Botón ver todas las noticias */}
          <div className="text-center mt-8">
            <Link
              href="#todas-noticias"
              className="inline-flex items-center bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Ver Todas las Noticias
              <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>

        {/* Suscripción a boletín */}
        <div className="mt-12 bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-8 text-white text-center">
          <h3 className="text-2xl font-bold mb-4">Mantente Informado</h3>
          <p className="text-blue-100 mb-6 max-w-2xl mx-auto">
            Suscríbete a nuestro boletín informativo y recibe las últimas noticias y eventos directamente en tu correo electrónico.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Tu correo electrónico"
              className="flex-1 px-4 py-3 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
            <button className="bg-yellow-500 text-blue-800 px-6 py-3 rounded-lg font-medium hover:bg-yellow-400 transition-colors">
              Suscribirse
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}