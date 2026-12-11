/**
 * CONFIGURACIÓN EDITABLE DE LA INVITACIÓN DE BODA
 * =================================================
 * Aquí puedes ajustar fácilmente:
 * 1. Las coordenadas o enlaces exactos de Google Maps para la Ceremonia y la Celebración.
 * 2. El archivo de música (solo coloca tu MP3 en la carpeta /assets con el nombre "musica.mp3").
 */

window.WEDDING_CONFIG = {
  // Ruta de la música de fondo.
  // Solo guarda tu archivo MP3 en la carpeta "assets" con el nombre "musica.mp3".
  music: {
    src: "assets/musica.mp3",
    volume: 0.45, // Volumen inicial (0.0 a 1.0)
    loop: true,
  },

  // Ubicaciones para los botones de Google Maps.
  // OPCIÓN A: Pon las coordenadas exactas (lat, lng) y se generará el enlace automáticamente.
  // OPCIÓN B: Si prefieres pegar un enlace corto de Google Maps (ej. "https://maps.app.goo.gl/..."),
  //           pégalo en "customUrl" y tendrá prioridad sobre las coordenadas.
  locations: {
    ceremony: {
      name: "Parroquia La Transfiguración del Señor",
      address: "Carrera 47 A # 138b Sur 40, Caldas, Antioquia",
      lat: null, // Ejemplo: 6.091234
      lng: null, // Ejemplo: -75.635678
      customUrl: "", // Opcional: pega aquí el link de Google Maps si ya lo tienes
    },
    celebration: {
      name: "CasaSur Eventos Campestres",
      address: "Vereda La Miel, Caldas, Antioquia",
      lat: null, // Ejemplo: 6.084321
      lng: null, // Ejemplo: -75.629876
      customUrl: "", // Opcional: pega aquí el link de Google Maps si ya lo tienes
    },
  },
};
