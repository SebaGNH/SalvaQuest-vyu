// R > src/config/appVersion.ts

// La versión se lee del package.json: al subirla ahí (una vez por cada entrega)
// cambia también lo que se muestra en pantalla, no hay que tocarla en otro lado.
export { version as APP_VERSION } from '../../package.json';
