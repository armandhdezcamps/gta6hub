import type { SeedCategory } from './types';

export const CATEGORIES: SeedCategory[] = [
  // Noticias
  { type: 'news', slug: 'oficial', name: 'Oficial', description: 'Comunicados y anuncios publicados por Rockstar Games.' },
  { type: 'news', slug: 'actualizaciones', name: 'Actualizaciones', description: 'Parches, actualizaciones de título y cambios en el juego, con sus notas oficiales.' },
  { type: 'news', slug: 'analisis', name: 'Análisis', description: 'Piezas de contexto y lectura editorial. Separan siempre hechos de opinión.' },

  // Guías
  { type: 'guide', slug: 'misiones-principales', name: 'Misiones principales', description: 'Recorridos de la historia, misión a misión.' },
  { type: 'guide', slug: 'misiones-secundarias', name: 'Misiones secundarias', description: 'Encargos, actividades y contenido opcional.' },
  { type: 'guide', slug: 'localizaciones', name: 'Localizaciones', description: 'Regiones, barrios y lugares de Leónida.' },
  { type: 'guide', slug: 'coleccionables', name: 'Coleccionables', description: 'Listados y rutas para completar cada colección.' },
  { type: 'guide', slug: 'consejos', name: 'Consejos', description: 'Lo práctico: decisiones, ajustes y atajos.' },
  { type: 'guide', slug: 'exploracion', name: 'Exploración', description: 'Rutas, paisajes y rincones fuera del camino marcado.' },
  { type: 'guide', slug: 'progreso', name: 'Progreso', description: 'Cómo organizar tu partida y seguir lo que te falta.' },

  // Personajes
  { type: 'character', slug: 'protagonistas', name: 'Protagonistas', description: 'Los dos personajes jugables.' },
  { type: 'character', slug: 'secundarios', name: 'Secundarios', description: 'Personajes presentados oficialmente por Rockstar.' },

  // Garaje: tipos verificables a simple vista. Las clases del juego (deportivos, muscle…)
  // se añadirán cuando estén documentadas.
  { type: 'vehicle', slug: 'coches', name: 'Coches', description: 'Turismos, deportivos, clásicos y todoterrenos.' },
  { type: 'vehicle', slug: 'motocicletas', name: 'Motocicletas', description: 'Dos ruedas, de ciudad, carretera o campo.' },
  { type: 'vehicle', slug: 'embarcaciones', name: 'Embarcaciones', description: 'Lanchas, barcos y kayaks.' },
  { type: 'vehicle', slug: 'aeronaves', name: 'Aeronaves', description: 'Avionetas, hidroaviones y helicópteros.' },

  // Secretos
  { type: 'secret', slug: 'easter-eggs', name: 'Easter eggs', description: 'Guiños escondidos deliberadamente por el estudio.' },
  { type: 'secret', slug: 'curiosidades', name: 'Curiosidades', description: 'Datos con contexto: historia de la saga, producción y detalles.' },
  { type: 'secret', slug: 'referencias', name: 'Referencias', description: 'Música, cine, cultura popular y la propia saga.' },
  { type: 'secret', slug: 'misterios', name: 'Misterios', description: 'Lo que todavía no tiene explicación.' },
  { type: 'secret', slug: 'localizaciones-especiales', name: 'Localizaciones especiales', description: 'Lugares singulares documentados.' },
  { type: 'secret', slug: 'teorias', name: 'Teorías', description: 'Hipótesis de la comunidad y de la prensa, presentadas como tales.' },

  // Mapa (categorías de jugador; las vacías se muestran como pendientes, nunca se rellenan con supuestos)
  { type: 'location', slug: 'regiones', name: 'Regiones y condados', description: 'Las regiones presentadas por Rockstar y los cinco condados del mapa oficial.' },
  { type: 'location', slug: 'ciudades', name: 'Ciudades y localidades', description: 'Ciudades, pueblos y zonas urbanas rotuladas en el mapa oficial.' },
  { type: 'location', slug: 'lugares-de-interes', name: 'Lugares de interés', description: 'Aeropuertos, parques, recintos y otros lugares rotulados.' },
  { type: 'location', slug: 'tiendas', name: 'Tiendas', description: 'Comercios verificados en el juego.' },
  { type: 'location', slug: 'gasolineras', name: 'Gasolineras', description: 'Estaciones de servicio verificadas en el juego.' },
  { type: 'location', slug: 'restaurantes', name: 'Restaurantes', description: 'Locales de comida verificados en el juego.' },
  { type: 'location', slug: 'garajes', name: 'Garajes y talleres', description: 'Garajes y talleres verificados en el juego.' },
  { type: 'location', slug: 'coleccionables', name: 'Coleccionables', description: 'Objetos para recoger, con ubicación verificada.' },
  { type: 'location', slug: 'misiones', name: 'Misiones', description: 'Puntos de inicio de misiones verificados.' },
  { type: 'location', slug: 'actividades', name: 'Actividades', description: 'Actividades opcionales verificadas en el juego.' },
  { type: 'location', slug: 'secretos', name: 'Secretos', description: 'Lugares singulares documentados.' },
  { type: 'location', slug: 'otros', name: 'Islas, cayos y otros', description: 'Islas, cayos y demás puntos rotulados en el mapa oficial.' },
];
