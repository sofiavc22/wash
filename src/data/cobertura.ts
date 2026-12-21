// Cobertura de wa$h. Para abrir o cerrar una zona, edita esta lista.
// "principal": zonas de arranque. "cercana": CP colindantes.

export type Zona = {
  cp: string;
  municipio: 'Cuautitlán Izcalli' | 'Atizapán de Zaragoza' | 'Coacalco de Berriozábal';
  tipo: 'principal' | 'cercana';
  fraccionamientos: string[];
};

export const cobertura: Zona[] = [
  // Zonas principales
  { cp: '54766', municipio: 'Cuautitlán Izcalli', tipo: 'principal', fraccionamientos: ['Bosques del Lago', 'Campestre del Lago'] },
  { cp: '52938', municipio: 'Atizapán de Zaragoza', tipo: 'principal', fraccionamientos: ['Condado de Sayavedra', 'Fincas de Sayavedra', 'Rancho San Juan'] },
  { cp: '52937', municipio: 'Atizapán de Zaragoza', tipo: 'principal', fraccionamientos: ['Club de Golf Valle Escondido', 'Hacienda de Valle Escondido'] },
  { cp: '52930', municipio: 'Atizapán de Zaragoza', tipo: 'principal', fraccionamientos: ['Bosque Esmeralda', 'Lomas de Valle Escondido', 'La Estadía', 'Plazas del Condado', 'Residencial Chiluca', 'Chiluca'] },
  { cp: '52989', municipio: 'Atizapán de Zaragoza', tipo: 'principal', fraccionamientos: ['Residencial Lago Esmeralda'] },

  // Coacalco de Berriozábal (municipio completo)
  { cp: '55700', municipio: 'Coacalco de Berriozábal', tipo: 'principal', fraccionamientos: ['San Francisco Coacalco', 'Bonito Coacalco', 'Colonial Coacalco', 'Conjunto Salamanca', 'El Vergel', 'Fuentes de San Francisco', 'Hacienda Cruztitla', 'Hacienda las Garzas', 'Parque Taxco Viejo', 'Privadas Coacalco', 'Real de Coacalco', 'Residencial Hacienda Capultitla', 'Residencial Paraíso', 'Residencial Santander', 'Villa Florencia', 'Zacuautitla'] },
  { cp: '55705', municipio: 'Coacalco de Berriozábal', tipo: 'principal', fraccionamientos: ['República Mexicana'] },
  { cp: '55707', municipio: 'Coacalco de Berriozábal', tipo: 'principal', fraccionamientos: ['Calpulli del Valle', 'Ejidal Canuto Luna', 'El Obelisco', 'Ex-Rancho San Felipe', 'La Cima', 'Lomas San Felipe'] },
  { cp: '55708', municipio: 'Coacalco de Berriozábal', tipo: 'principal', fraccionamientos: ['Hidalgo'] },
  { cp: '55709', municipio: 'Coacalco de Berriozábal', tipo: 'principal', fraccionamientos: ['Conjunto San Diego', 'COOR Coacalco', 'El Gigante', 'Villas Gigante'] },
  { cp: '55710', municipio: 'Coacalco de Berriozábal', tipo: 'principal', fraccionamientos: ['Arcos las Torres', 'Las Rosas', 'Rancho la Providencia', 'Residencial Las Dalias', 'Villa de las Flores', 'Sección Jardín Las Plazas'] },
  { cp: '55712', municipio: 'Coacalco de Berriozábal', tipo: 'principal', fraccionamientos: ['Dalias', 'Los Héroes Coacalco', 'San Francisco Coacalco Sección Hacienda'] },
  { cp: '55713', municipio: 'Coacalco de Berriozábal', tipo: 'principal', fraccionamientos: ['Ampliación Villa de Reyes', 'La Floresta', 'Rincón de las Fuentes', 'Rinconada Coacalco', 'Villa de Reyes'] },
  { cp: '55714', municipio: 'Coacalco de Berriozábal', tipo: 'principal', fraccionamientos: ['Hacienda San Pablo', 'Los Almendros', 'Los Olivos', 'Niños Héroes', 'Potrero II', 'Residencial Plaza Coacalco', 'San Lorenzo Tetlixtac', 'Tetlacolili'] },
  { cp: '55715', municipio: 'Coacalco de Berriozábal', tipo: 'principal', fraccionamientos: ['Los Sabinos II', 'Santa María Magdalena Huizachitla'] },
  { cp: '55716', municipio: 'Coacalco de Berriozábal', tipo: 'principal', fraccionamientos: ['Jardines de San José', 'Sección las Villas'] },
  { cp: '55717', municipio: 'Coacalco de Berriozábal', tipo: 'principal', fraccionamientos: ['Bosques del Valle', 'El Chaparral', 'El Laurel', 'Ex-Hacienda San Felipe', 'Las Bugambilias', 'Los Portales', 'Periodistas Revolucionarios', 'Rancho la Palma'] },
  { cp: '55718', municipio: 'Coacalco de Berriozábal', tipo: 'principal', fraccionamientos: ['José María Morelos y Pavón', 'Joyas de Coacalco', 'La Guadalupana', 'Las Garzas', 'Los Cedros', 'Potrero la Laguna', 'Potrero Popular', 'Santa María II', 'Santa María III'] },
  { cp: '55719', municipio: 'Coacalco de Berriozábal', tipo: 'principal', fraccionamientos: ['El Pantano', 'Plaza las Flores', 'Rinconada San Felipe', 'San Rafael Coacalco', 'Santa María I'] },
  { cp: '55720', municipio: 'Coacalco de Berriozábal', tipo: 'principal', fraccionamientos: ['Parque Residencial Coacalco'] },
  { cp: '55726', municipio: 'Coacalco de Berriozábal', tipo: 'principal', fraccionamientos: ['Camino Real El Granero', 'Granjas San Cristóbal', 'Hacienda del Teruel', 'La Vista', 'Star', 'Valle Florido', 'Villa Florida'] },
  { cp: '55728', municipio: 'Coacalco de Berriozábal', tipo: 'principal', fraccionamientos: ['COOR Granjas', 'El Granero', 'El Oasis', 'Las Brisas'] },
  { cp: '55729', municipio: 'Coacalco de Berriozábal', tipo: 'principal', fraccionamientos: ['Los Sabinos I', 'SITATYR'] },
  { cp: '55730', municipio: 'Coacalco de Berriozábal', tipo: 'principal', fraccionamientos: ['Villa las Manzanas'] },
  { cp: '55736', municipio: 'Coacalco de Berriozábal', tipo: 'principal', fraccionamientos: ['Lomas de Coacalco'] },
  { cp: '55737', municipio: 'Coacalco de Berriozábal', tipo: 'principal', fraccionamientos: ['Jalatlaco', 'Mediterráneo'] },
  { cp: '55738', municipio: 'Coacalco de Berriozábal', tipo: 'principal', fraccionamientos: ['El Ranchito', 'Hacienda Taxco Viejo', 'Loma Bonita'] },
  { cp: '55739', municipio: 'Coacalco de Berriozábal', tipo: 'principal', fraccionamientos: ['Los Acuales'] },

  // CP cercanos
  { cp: '54760', municipio: 'Cuautitlán Izcalli', tipo: 'cercana', fraccionamientos: ['Lago de Guadalupe', 'Bosques de Morelos'] },
  { cp: '54765', municipio: 'Cuautitlán Izcalli', tipo: 'cercana', fraccionamientos: ['Lomas del Bosque', 'El Tikal'] },
  { cp: '54767', municipio: 'Cuautitlán Izcalli', tipo: 'cercana', fraccionamientos: ['Granjas Lomas de Guadalupe'] },
  { cp: '54764', municipio: 'Cuautitlán Izcalli', tipo: 'cercana', fraccionamientos: ['Santa María de Guadalupe la Quebrada'] },
  { cp: '54744', municipio: 'Cuautitlán Izcalli', tipo: 'cercana', fraccionamientos: ['Colinas del Lago', 'Nopaltepec'] },
  { cp: '52936', municipio: 'Atizapán de Zaragoza', tipo: 'cercana', fraccionamientos: ['Prado Largo'] },
  { cp: '52934', municipio: 'Atizapán de Zaragoza', tipo: 'cercana', fraccionamientos: ['Rancho Blanco Ejido de Espíritu Santo'] },
  { cp: '52959', municipio: 'Atizapán de Zaragoza', tipo: 'cercana', fraccionamientos: ['Club de Golf Hacienda'] },
  { cp: '52957', municipio: 'Atizapán de Zaragoza', tipo: 'cercana', fraccionamientos: ['Mayorazgos del Bosque', 'Mayorazgos de los Gigantes', 'Mayorazgos de la Concordia', 'Club Hípico San Miguel'] },
];

export const cpsCubiertos = cobertura.map((z) => z.cp);
