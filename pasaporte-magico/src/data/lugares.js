export const CATEGORIAS = {
  cafeterias: { n: 'Cafeterías', c: '#1D4A8C', i: '☕' },
  restaurantes: { n: 'Restaurantes', c: '#E6007E', i: '🍴' },
  artesanias: { n: 'Artesanías', c: '#FF8200', i: '🏺' },
  tours: { n: 'Tours', c: '#6D8B5E', i: '📍' },
};

export const ESTADOS = [{ nombre: 'Puebla', pueblos: [{ id: 'xicotepec', nombre: 'Xicotepec de Juárez' }] }];

export const PUEBLO = {
  id: 'xicotepec',
  nombre: 'Xicotepec de Juárez',
  rating: 4.7,
  desc: 'Un Pueblo Mágico ubicado en la Sierra Norte del estado de Puebla, México, conocido por sus cafetales, su clima cambiante y su legado histórico. Su nombre proviene del náhuatl y significa "cerro de jicotes", y en 1920 fue sede temporal de los poderes federales tras la muerte de Venustiano Carranza.',
  centro: [20.2761, -97.9611], // centro de Xicotepec de Juárez (Mapcarta / OpenStreetMap)
  catalogo: [
    ['restaurantes', 'Restaurantes', 'Gastronomía local y sabores tradicionales de cada Pueblo Mágico.'],
    ['cafeterias', 'Cafés', 'Café local y ambientes acogedores con esencia tradicional.'],
    ['artesanias', 'Artesanías', 'Textiles, barro y piezas hechas a mano por artesanos locales.'],
    ['tours', 'Tours', 'Recorridos, aventura y naturaleza en la Sierra Norte.'],
  ],
};

const S = (n, d, p, items) => ({ n, d, p, items });
const M = (n, items) => S(n, null, null, items.split('|'));
const base = { rating: 0, ops: 0, tit: 'Menú disponible', dir: 'Col. Centro, 73080 Xicotepec de Juárez, Pue.' };

const L = [
  // ---------- Cafeterías ----------
  { ...base, id: 'luzdeluna', cat: 'cafeterias', nombre: 'Luz de luna', titulo: 'Luz de Luna', rating: 5, ops: 3, precio: '$200-300 por persona', tel: '764 765 5394', fb: 'Luz de Luna Xicotepec', ig: 'luzdelunaxicotepec', dir: 'Liquidámbar 23, Col. Fovissste, 73080 Xicotepec de Juárez, Pue.',
    desc: 'Es una cafetería en Xicotepec de Juárez que ofrece café, hamburguesas y alimentos en un ambiente agradable y acogedor.',
    serv: [M('Bebidas', 'Bebidas calientes|Bebidas frías|Malteadas|Sodas italianas|Tizanas|Frappés|Frappés de agua|Refrescos'), M('Alimentos', 'Molletes|Hamburguesas|Crepas|Crepa salada|Huevos al gusto|Tortas|Snacks|Postres|Sushi')] },
  { ...base, id: 'azotea116', cat: 'cafeterias', nombre: 'Azotea 116', rating: 2.6, ops: 3, precio: '$200-300 por persona', tel: '764 103 5194', fb: 'Azotea 116', ig: 'azotea_116', dir: 'Pl. de La Constitución 116, Col Centro, 73080 Xicotepec de Juárez, Pue.',
    desc: 'Es una cafetería y espacio con terraza ubicado en el centro de Xicotepec de Juárez, Puebla, conocido por su tradición cafetalera familiar y vista panorámica desde la azotea.',
    serv: [
      M('Entradas', 'Esquite|Nachos con queso|Guacamole|Cazuelita de queso fundido con chistorra'),
      M('Molletes', 'Jamón de pavo|Chorizo|Pastor'),
      M('Emparedados', 'Sándwich de jamón|Cuernito de jamón|Vegetariano'),
      M('Baguettes', 'Jamón de pavo|Arrachera|Jamón Serrano'),
      M('Pan Pizza', 'Chistorra|Jamón Serrano|Pastor'),
      M('Antojitos', 'Sincronizada|Las Güeritas|Chorizo|Pastor|Arrachera|Pepito de Arrachera'),
      M('Postres', 'Bisquet|Brownie|Tartaleta de Manzana|Tartaleta de Maracuyá|Tartaleta de Zarzamora|Tartaleta de Nuez|Pastel de Chocolate|Helado'),
      M('Frappés', 'Frappé Natural|Frappé de Chocolate|Frappé de Cajeta|Frappé de Caramelo|Frappé Irlandés|Frappé Amaretto|Frappé Rompope|Frappé Vainilla|Frappé Chocomenta|Frappé Macadamia|Frappé Oreo'),
      M('Capuchinos fríos', 'Capuchino Natural|Capuchino de Sabor'),
      M('Cafetería', 'Café Expreso|Exprés Doble|Cortado|Americano|Café de Olla|Café con Leche|Lechero|Latte|Chocolate|Chocolate Blanco|Té Chai|Té'),
      M('Bebidas', 'Naranjada|Limonada|Sodas Italianas|Agua de Horchata|Agua de Jamaica|Agua de Limón con Chía|Agua Embotellada|Agua Mineral|Chescos'),
    ] },
  { ...base, id: 'amalindo', cat: 'cafeterias', nombre: 'Amalindo', rating: 4.5, ops: 3, precio: '$200-400 por persona', tel: '764 765 6347', fb: 'Amalindo café', ig: 'ama.lindo', dir: 'Av. 2 de Abril #115, Col Centro, Puebla Centro, Mexico',
    desc: 'Es un conocido restaurante ubicado en el centro de Xicotepec de Juárez, Puebla, que ofrece café recién hecho, desayunos y opciones a la carta con un toque creativo.',
    serv: [
      M('Alimentos', 'Enchiladas Suizas|Molletes|Tostadas|Cuernitos Hawaianos'),
      M('Postres y Repostería', 'Pay de Queso|Pay de Queso con Zarzamora|Concha de Mantequilla|Concha con Natas|Roles|Cuernito Dulce|Crepa|Waffle|Canelés|Magdalenas|Muffins de Arándanos'),
      M('Snacks', 'Papas a la Francesa|Maruchan|Nachos'),
      M('Cafetería y Bebidas', 'Café:|Café|Café preparado al momento|Bebidas de temporada|Extras:|Leche de Almendras|Leche Deslactosada|Batidos:'),
      M('Opciones de toppings para crepas y waffles:', 'Fresas|Nutella|Philadelphia|Lechera|Zarzamora|Cajeta|Plátano|Nuez'),
    ] },
  { ...base, id: 'aristoteles', cat: 'cafeterias', nombre: 'Aristóteles Coffee Shop', rating: 4.4, ops: 3, precio: '$200-300 por persona', tel: '764 115 4412', fb: 'Café Aristóteles', ig: 'cafearistoteles', dir: 'Colegiatura 137, Col. Centro, 73080 Xicotepec de Juárez, Pue.',
    desc: 'Es una cafetería de especialidad en Xicotepec que ofrece café, bebidas creativas, postres y platillos variados, en un ambiente ideal para convivir.',
    serv: [
      M('Desayunos', 'Aristóteles Broken Eggs|Los Nobles|Los Bravos|Divorciados'),
      M('Omelettes', 'Súper Clásico|Vaquerón de Rodeo|La Portabella'),
      M('Los Chilakillers', 'Sándwich de jamón|Cuernito de jamón|Vegetariano'),
      M('Super Toasts', 'Avocado Toast|Salmon Toast|Sunrise Toast'),
      M('Antojitos mexicanos', 'Empalmadas|Taquitos Dorados|Cecina Vaquera|Adelitas|Enchiladas Gran Valentía|Enchiladas Suizas|Enfrijoladas Tampiqueñas|Chalupitas|Chilaquiles Fragata|Tostadas de Tinga|Sincronizada Clásica|Molletes'),
      M('Zona de emparedados', 'Pan:|Baguette|Chapata|Pan Blanco|Relleno:|Milanesa Crujiente|Cochinita Pibil|Jamón de Pavo|Tinga de Pollo|Salchicha de Pavo|Pollo|Atún|Veggie|Rellenos especiales:|Salmón|Jamón Serrano|Armada Suiza|Cecina al Piquín|Italiano'),
      M('Cuernitos planchados', 'Jamón de Pavo|Jamón Serrano|Pollo|Cochinita|Pulled Pork|Pastor Negro'),
      M('Black Pastor', 'Taco|Costra de Queso|Gorila|Chapata|Quesadillota|Pan Árabe (Pita)|Triplete con Queso'),
      M('Carnes y especialidades', 'Pastor Negro|Pastor Rojo|Pulled Pork|Cerdo al Horno|Carne Árabe|Cordero al Horno|Chistorra|Pollo Habanero|Cecina|Chorizo Argentino|Chorizo Rojo'),
      M('Para compartir', 'Colmillos de Tiburón|Papas a la Francesa|Papas Crisscut Ajo|Papas de la Casa|Tabla Aristóteles|Súper Club Sandwich|Cornamenta|Nachos Aristóteles|Nachos Turbo'),
      M('Ensaladas', 'Aristóteles|Pitágoras|Platón|Sócrates|Zenón'),
      M('Bowls', 'Açaí Orgánico|Mango|Matcha'),
      M('Pastas', 'Pastas italianas:|Fetuccini|Fussili|Spaghetti|Salsas para pastas:|Aristóteles|Alfredo|Boloñesa|Italiana Clásica'),
      M('Zona de postres', 'Postres:|Crepas con Philadelphia|Waffle con Helado|Bubble Waffle con Helado|Pay de Queso|Repostería:|Pay de Manzana|Brownie: La Maravilla|Pastel de Chocolate|Panqué de Naranja|Cheesecake de Oreo|Bisquet con Nata|Más dulzura:|Pastel de Crepas|Concha con Nata y Romero|Pan con Mantequilla|Cremalimón|Pumpkin Pie'),
      M('Bar de café', 'Capuccino|Latte Italiano|Latte Licor 43|Mokaccino|Mokaccino Oaxaqueño|Lechero|Americano|Café de Olla|Expresso'),
      M('Barra fría', 'Frappé Aristóteles|Frappé Baileys|Frappé Pumpkin Spice|Frappé Kit Kat|Frappé Taro|Frappé Oreo|Frappé Mazapán|Frappé Avellana Suprema|Frappé Caramelo|Frappé Moka|Nube de Café|Italiano en las Rocas'),
      M('Bebidas especiales – Lattes', 'Pumpkin Spice|Taro|Carbón-Vainilla|Matcha|Mezcla Dorada'),
      M('Más cafés y bebidas', 'Carajillo|Black Russhi|Iced Latte|Limonada del Rey|Limonada de la Reina|Limonada del Pirata|Orange Brew'),
      M('Bebidas legendarias', 'Guerrero Jaguar|Guerrero Kukulkán|Guerrero Mono|Matcha Quetzalcóatl'),
      M('Tisanas frutales', 'Morado Real|Dorado Amanecer|Rojo Atardecer|Amor en Rosa|Verde Tropical|Moras Silvestres|Fresa Kiwi|Ponche de Guayaba|Panda Verde|Korean Strawberry Milk'),
      M('Tisanas herbales', 'Manzana Canela|Manzanilla|Hierbabuena|Té Verde|Tila|Relajante|Limón'),
      M('Té Chai', 'Chai Classic|Elefante|Orca|Toucan'),
      M('Sodas italianas', 'Arándano|Frambuesa|Mora Azul|Zarzamora|Fresa|Maracuyá|Azul Curacao|Litchi|Manzana Verde|Mango|Plátano|Menta|Sandía|Kiwi|Lavanda'),
      M('Bebidas clásicas', 'Smoothie de Guayaba|Smoothie de Frutos Rojos|Smoothie de Mango|Smoothie de Litchi|Mojito Clásico|Mojito Black|Mojito Red|Mojito Yellow|Mojito Green|Malteadas|Piña Colada|Sangría Aristóteles|Limonada|Naranjada|Chocolate Oaxaqueño|Refrescos y Jugos|Agua Embotellada|Agua Alcalina'),
      M('Bebidas de temporada', 'Mango Cool|Tamarinchulo|Fresa Estelar|Yuzu Blood Orange|Yuzu Lavanda|Frappé Súper Mora Cuántica'),
      M('Licores digestivos', 'Jarra de Clericot|Frappé de Clericot|Copa de Clericot|Crema de Piñón|Acáchul Orgánico|Licor de Café|Rompope|Baileys'),
    ] },
  // ---------- Restaurantes ----------
  { ...base, id: 'teporingo', cat: 'restaurantes', nombre: 'Teporingo', rating: 5, ops: 2, precio: '$200-400 por persona', tel: '764 103 5194', fb: 'Teporingo Cocina Fusión', ig: 'teporingo.cocinafusion', dir: '2 de Abril 143, Col Centro, 73080 Xicotepec de Juárez, Pue.',
    desc: 'Es un conocido restaurante ubicado en el centro de Xicotepec de Juárez, Puebla, que ofrece café recién hecho, desayunos y opciones a la carta con un toque creativo.',
    serv: [
      S('Desayunos', null, null, ['Huevos a la Sarteneta', 'Huevos Margarita', 'Desayuno Ejecutivo', 'Chilaquiles', 'Enchiladas Suizas', 'Enchiladas con Cecina', 'Sandwich', 'Tortas', 'Molletes']),
      S('Cocina Japonesa', null, null, ['Ebys especialidad de la casa', 'Ebys Philadelphia', 'Yaquimeshi de verduras', 'Yaquimeshi Combinado', 'Tepanyaki', 'Tempura Helado', 'Kushiague', 'Ramen de la casa', 'Ramen Coreano', 'Dumplings']),
      S('Makis', null, null, ['Mango Roll', 'Aguacate Roll', 'California Kani', 'Philadelphia Especial', 'Philadelphia Maki', 'Salmon Roll', 'Chipo Maki', 'Sushirritos', 'Dragon Roll', 'Cheese Roll']),
      S('Hamburguesas', null, null, ['Carne', 'Doble Carne', 'Mar y Tierra', 'Ranchera', 'Vegetariana', 'Nueva', 'Angus Prime', 'Papas a la francesa']),
      S('Café', null, null, ['Espresso', 'Americano', 'Lechero', 'Capuchino', 'Irlandés', 'Carajillo', 'Affogato', 'Frapés', 'Té', 'Malteada']),
      S('Bebidas', null, null, ['Limonada', 'Naranjada', 'Melo Teporingo', 'Agua de fruta de temporada', 'Jarra', 'Refresco', 'Flotante Coca-Cola']),
      S('Bar', null, null, ['Mojito tradicional', 'Mojito fresa', 'Piña colada', 'Cuba libre', 'Paloma', 'Margarita', 'Tequila Sunrise', 'Copa Clericot', 'Jarra Clericot', 'Mezcalita tamarindo', 'Soju']),
      S('Cerveza', null, null, ['Cerveza', 'Bohemia', 'XX Lager', 'Strongbow', 'Indio', 'Sol Obscura', 'Sol Clara', 'Superior', 'Heineken 0.0', 'Michelada', 'Chelada']),
      S('Cortes', null, null, ['Cortes:', 'Angus Prime', 'Rib Eye', 'T-Bone', 'Aguja', 'Arrachera', 'Guarniciones:', 'Ensalada de la casa', 'Papas a la francesa', 'Verduras al vapor', 'Espinacas a la crema', 'Nopales asados con cebollitas']),
      S('Especialidades', null, null, ['Ensaladas', 'Tapas', 'Lasagna', 'Pastas', 'Baguette', 'Del Mar']),
    ] },
  { ...base, id: 'tostadora', cat: 'restaurantes', nombre: 'La Tostadora Xico', rating: 4.6, ops: 3, precio: '$200-400 por persona', tel: '764 764 2405', fb: 'La Tostadora XICO', ig: 'latostadoraxico', dir: '2 de Abril 143, Col Centro, 73080 Xicotepec de Juárez, Pue.',
    desc: 'Es una cafetería y restaurante ubicado en el centro de Xicotepec de Juárez, Puebla. Se distingue por su café tostado artesanalmente, desayunos, brunch y una variedad de platillos mexicanos, como molotes, chilaquiles y burritos. Cuenta con un ambiente acogedor y familiar, ideal para disfrutar de alimentos, bebidas y momentos de convivencia.',
    serv: [
      S('Carta', null, null, ['Burrito Norteño', 'Burritos', 'Chilaquiles con Cecina', 'Molotes', 'Enchiladas Suizas', 'Tlacoyos con Cecina', 'Baguette de Cochinita Pibil', 'Elote', 'Tacos', 'Nachos', 'Chips y Guacamole', 'Fish / Pescado']),
      S('Cafetería y bebidas', null, null, ['Café Americano', 'Espresso Cortado', 'Espresso Doble Cortado', 'Latte', 'Café Baileys', 'Frappes', 'Malteada de Conejito', 'Taro', 'Matcha', 'Chai Tostadora', 'Smoothies', 'Jugos', 'Limonada', 'Clericot']),
      S('Postres', null, null, ['Pan de Elote', 'Concha con Nata', 'Carlotita de Limón']),
    ] },
  { ...base, id: 'tawita', cat: 'restaurantes', nombre: 'Barbacoa Tawita', rating: 4.6, ops: 3, precio: '$200-400 por persona', tel: '764 103 5194', fb: 'Teporingo Cocina Fusión', ig: 'teporingo.cocinafusion', dir: '2 de Abril 143, Col Centro, 73080 Xicotepec de Juárez, Pue.',
    desc: 'Es un conocido restaurante ubicado en el centro de Xicotepec de Juárez, Puebla, que ofrece café recién hecho, desayunos y opciones a la carta con un toque creativo.',
    serv: [
      S('Para llevar', null, null, ['Barbacoa (Panza)', 'Cueritos de Puerco', 'Tacos de Barbacoa, Panza y Cueritos', 'Cabeza', 'Pata de Borrego', 'Consomé', 'Panza']),
      S('Para comer ahí', null, null, ['Barbacoa y Panza', 'Cueritos de Puerco', 'Tacos de Barbacoa, Panza y Cueritos', 'Cabeza', 'Consomé con Carne', 'Consomé con Pata', 'Consomé', 'Medio Consomé', 'Pata de Borrego', 'Postre']),
      S('Tacos de barbacoa de res', null, null, ['Tacos de Barbacoa de Res', 'Taco de Lengua', 'Taco de Tripa']),
      S('Bebida sin alcohol', null, null, ['Refrescos:', 'Manzana Zacatlán', 'Boing', 'Jarrito', 'Coca-Cola', 'Agua Mineral', 'Coca-Cola sin Azúcar', 'Squirt', 'Sangría Casera', 'Vaso Chelada', 'Agua de sabor:', 'Jarra de Agua de Jamaica', 'Vaso de Agua de Jamaica', 'Agua Natural', 'Litro de Agua de Jamaica', 'Café:', 'Taza de Café negro']),
      S('Bebidas alcohólicas', null, null, ['Cerveza:', 'Cerveza Modelo', 'Sol Oscura', 'Lager Especial', 'Pulque:', 'Litro de Pulque', 'Medio Litro de Pulque', 'Vaso de Pulque']),
    ] },
  { ...base, id: 'colibri', cat: 'restaurantes', nombre: 'Colibrí La Casa de Piedra', rating: 4.6, ops: 3, precio: '$200-400 por persona', tel: '771 773 9832', fb: 'Colibrí La Casa de Piedra Restaurante', ig: 'colibrilacasadepiedra', dir: '17 de Junio Norte 111, Col. Centro, 73080 Xicotepec de Juárez, Pue.',
    desc: 'Restaurante de cocina mexicana contemporánea y de autor estilo "del huerto a tu mesa" en Xicotepec de Juárez, Puebla.',
    serv: [
      S('Desayunos', null, null, ['Chilaquiles', 'Huevos con Cecina en Salsa Morita', 'Enchiladas Suizas', 'Tlacoyos con Cecina']),
      S('Entradas y sopas', null, null, ['Sopa de Tortilla', 'Empanadas']),
      S('Ensalada', null, null, ['Ensalada Colibrí']),
      S('Platillos principales', null, null, ['Salmón', 'Spaghetti', 'Mole', 'Chile en Nogada Capeado']),
      S('Bebidas', null, null, ['Café', 'Café de Olla', 'Vino', 'Mezcal', 'Coctelería de Autor', 'Cóctel de Acachul']),
    ] },
  // ---------- Artesanías ----------
  { ...base, id: 'bellezaserrana', cat: 'artesanias', nombre: 'Artesanías Belleza Serrana', rating: 4.8, ops: 3, precio: '$200-400 por artículo', fb: 'Artesanías Belleza Serrana', ig: 'artesanias_belleza_serrana', dir: 'Col Centro, 73080 Xicotepec de Juárez, Pue.', tit: 'Productos principales',
    desc: 'Encontrarás textiles y piezas elaboradas a mano, como cojines y vestidos tradicionales, que representan la creatividad y las técnicas artesanales de Xicotepec. Reflejan la riqueza cultural y las tradiciones, destacando el talento y la creatividad de los artesanos locales.',
    serv: [S('Ropa y moda tradicional', 'Blusas, vestidos, guayaberas y prendas de manta con bordados artesanales a mano.'), S('Colecciones especiales', 'Diseños temáticos por temporada (como Día de Muertos / Todos Santos o fiestas patrias), así como accesorios (velos, collares, etc.).')] },
  { ...base, id: 'pabellon', cat: 'artesanias', nombre: 'Pabellón Artesanal Xicotepec', rating: 4.6, precio: '$200-400 por artículo', fb: 'Pabellón Artesanal Xicotepec', dir: 'Zaragoza 131, Col Centro, 73080 Xicotepec de Juárez, Pue.', tit: 'Servicios turísticos',
    desc: 'Es un espacio cultural y comercial ubicado en el corazón de Xicotepec de Juárez, Puebla, único en su tipo en el estado.',
    serv: [S('Artesanías y Textiles', 'Alberga a decenas de artesanos locales que elaboran prendas y accesorios con técnicas tradicionales como el bordado de corazón amarrado, el telar de cintura y el bordado atravesado (blusas, vestidos, cinturones).'), S('Productos Regionales', 'Vinos, licores artesanales, cervezas locales, café de la región, salsas, pan y dulces típicos como el jamoncillo.'), S('Arte y Cultura', 'Cuenta con un mural representativo de la identidad e historia del pueblo mágico, además de espacios destinados a exposiciones plásticas, pintura y muestras de danza.')] },
  { ...base, id: 'manitas', cat: 'artesanias', nombre: 'Manitas Artesanas de Xicotepec', rating: 4.6, precio: '$200-400 por artículo', fb: 'Manitas Artesanas', ig: 'manitasartesanas_xico', dir: '2 de Abril 143, Col Centro, 73080 Xicotepec de Juárez, Pue.', tit: 'Productos y servicios',
    desc: 'Establecimiento local en Xicotepec de Juárez, Puebla, dedicado a la confección, bordado, manualidades y venta de productos artesanales.',
    serv: [S('Textiles', 'Confección, bordado, deshilado y pintura en tela de productos textiles (como vestidos artesanales y prendas con bordados).'), S('Manualidades en madera', 'Elaboración de artesanías en madera, como pequeños baúles y figuras talladas a mano, que destacan la creatividad y el trabajo artesanal local.'), S('Bisutería', 'Encuentra una variedad de accesorios y artículos artesanales, desde bisutería y joyería en plata hasta productos elaborados mediante serigrafía.')] },
  { ...base, id: 'pasillo', cat: 'artesanias', nombre: 'El Pasillo con Olor a Barro', rating: 5, ops: 3, precio: '$200-400 por artículo', tel: '55 3785 0045', fb: 'El pasillo con olor a barro', dir: 'Juan Escutia 631, Col Centro, 73080 Xicotepec de Juárez, Pue.', tit: 'Productos',
    desc: 'Es un pintoresco espacio dedicado a la venta de artesanías y loza de barro tradicional mexicana.',
    serv: [S('Cazuelas', 'Recipientes de barro ideales para preparar guisos tradicionales.'), S('Ollas', 'Vasijas artesanales utilizadas para cocinar y almacenar alimentos.'), S('Jarros', 'Recipientes de barro para servir bebidas.'), S('Platos', 'Piezas artesanales para servir alimentos.'), S('Utensilios de cocina', 'Artículos de barro hechos a mano para preparar y cocinar alimentos.')] },
  // ---------- Tours ----------
  { ...base, id: 'cafetour', cat: 'tours', nombre: 'Tour de café', rating: 5, ops: 3, precio: '$200-290 por persona', tel: '55 3144 8525', dir: 'Privada Adolfo López Mateos 100-Int B, Col. Centro, 73080 Xicotepec de Juárez, Puebla.', tit: 'Actividades Disponibles',
    titulo: 'Tour del Café y Cata "Román Valderrábano El Catador"',
    desc: 'Descubre la tradición cafetalera de Xicotepec mediante un recorrido por cafetales y senderos del bosque de niebla. Aprende sobre el proceso de producción del café y disfruta de una experiencia sensorial con una cata guiada por un experto.',
    serv: [S('Tour Completo', '(incluye recorrido por el cafetal y taller de catación; ahorro de $50 MXN). Nota importante: el costo mínimo para abrir cualquier reservación es el equivalente a 4 personas (aplica incluso si asiste una sola persona).', 300), S('Recorrido por el cafetal', 'Visita guiada por nuestras plantaciones en el bosque mesófilo. Acompañados por guías especializados, conocerás el ecosistema único donde crece nuestro café.', 150), S('Taller de Catación', 'Aprende a identificar notas y aromas con Román Valderrábano.', 200), S('Cocina Tradicional de Humo', 'Degusta nuestra gastronomía en ollas de barro con técnicas ancestrales.', 200)] },
  { ...base, id: 'turibus', cat: 'tours', nombre: 'Turibús de Xicotepec', rating: 0, precio: '$50-100 por persona', tel: '764 764 2419', dir: 'Plaza de la Constitución s/n, Col. Centro, CP 73080, Xicotepec de Juárez, Puebla', tit: 'Servicio turístico',
    desc: 'El Turibús de Xicotepec Pueblo Mágico ya cuenta con 2 rutas para que vivas una experiencia única recorriendo nuestros principales atractivos turísticos.',
    serv: [S('Ruta para adultos', 'Disfruta de un recorrido turístico por los principales atractivos de Xicotepec, conociendo su historia, cultura y tradiciones mientras descubres los encantos del Pueblo Mágico.', 100), S('Ruta para niños', 'Diviértete descubriendo Xicotepec en un recorrido lleno de diversión, donde los pequeños podrán conocer sus lugares más emblemáticos, historias y tradiciones de una manera entretenida.', 50)] },
  { ...base, id: 'ecoadventures', cat: 'tours', nombre: 'Eco Adventures MX', rating: 5, ops: 3, precio: '$200-600 por persona', tel: '55 3144 8525', dir: 'Priv. Adolfo López Mateos 100, Xicotepec de Juárez, Mexico, 73080', tit: 'Actividades y Experiencias',
    desc: 'Creadores de experiencias turísticas en la Sierra Norte de Puebla. Compartimos nuestra pasión por la cultura y la naturaleza en paisajes increíbles en Xicotepec y otros Pueblos Mágicos y la deslumbrante Sierra Poblana.',
    serv: [S('Senderismo y naturaleza', 'Recorridos guiados por paisajes de la región, como la zona basáltica de San Agustín y formaciones naturales en comunidades como El Cajón.'), S('Aventura', 'Actividades de rápel y barranquismo en caídas de agua y cañones de la sierra.'), S('Rutas del café', 'Rutas del café e inmersión en la gastronomía local huasteca y serrana (degustación de antojitos, itacates y platillos tradicionales).'), S('Excursiones y campamentos', 'Caminatas guiadas y pernocta en contacto directo con los bosques de niebla de la zona.')] },
  { ...base, id: 'yolotli', cat: 'tours', nombre: 'Ecoturismo Yolotli', rating: 5, ops: 3, precio: '$150-600 por persona', tel: '776 124 0004', dir: 'Encinos #53 Xicotepec De Juárez, Puebla 73080', tit: 'Servicios turísticos',
    desc: 'En Ecoturismo Yolotli ofrecemos servicios de calidad que ayudan en gran medida a garantizar que se cumplan sus requisitos. Contamos con profesionales capacitados y que tienen los conocimientos técnicos necesarios sobre el tema.',
    serv: [S('Recorridos en bicicleta', 'Recorre los paisajes y atractivos de Xicotepec en bicicleta, explorando sus rincones naturales y disfrutando de una experiencia llena de aventura y contacto con la naturaleza.'), S('Turismo de aventura', 'Disfruta de emocionantes experiencias al aire libre, explorando los paisajes naturales de Xicotepec mediante actividades llenas de adrenalina, aventura y diversión.'), S('Ecoturismo', 'Conecta con la naturaleza de Xicotepec a través de recorridos por paisajes, bosques y espacios naturales, disfrutando de una experiencia de tranquilidad y aprendizaje ambiental.'), S('Cascada cola de caballo', '¿Está buscando vivir una experiencia como si fuera una persona local? Si es así, este recorrido es una excelente opción para usted. Yo me encargaré de toda la logística del recorrido.', 500), S('Cascada Velo de novia', 'Cuando visita un nuevo destino, ¿prefiere hacer recorridos con un guía profesional? ¿Le gusta escuchar una opinión local en los lugares que visita? Si es así, este recorrido es una excelente opción para usted.', 300), S('Cascada El Salto', '¿Está buscando vivir una experiencia fuera de lo común? Ven y disfruta de esta maravillosa ruta y pon en práctica tus sentidos de supervivencia.', 500)] },
];


// Redes sociales de cada lugar: [texto a mostrar, enlace]. Sin entrada = no tiene.
export const REDES = {
  amalindo: { fb: ['Amalindo café', 'https://www.facebook.com/AmalindoCafe/'], ig: ['ama.lindo', 'https://www.instagram.com/ama.lindo/'] },
  aristoteles: { fb: ['Café Aristóteles', 'https://www.facebook.com/CafeAristotelesMx/'], ig: ['cafearistotelesmx', 'https://www.instagram.com/cafearistotelesmx/'] },
  azotea116: { fb: ['Azotea 116', 'https://www.facebook.com/Azotea116/'], ig: ['azotea_116', 'https://www.instagram.com/azotea_116/'] },
  luzdeluna: { fb: ['Luz de Luna Xicotepec', 'https://www.facebook.com/p/Luz-de-Luna-Xicotepec-61588706500082/'], ig: ['luzdelunaxicotepec', 'https://www.instagram.com/luzdelunaxicotepec'] },
  teporingo: { fb: ['Teporingo Cocina Fusión', 'https://www.facebook.com/p/Teporingo-Cocina-Fusi%C3%B3n-61583734688020/'], ig: ['teporingo.cocinafusion', 'https://www.instagram.com/teporingo.cocinafusion/'] },
  tostadora: { fb: ['La Tostadora XICO', 'https://www.facebook.com/TostadoraXico/'], ig: ['latostadoraxico', 'https://www.instagram.com/latostadoraxico/'] },
  tawita: { fb: ['Barbacoa El Tawita', 'https://www.facebook.com/p/Barbacoa-El-Tawita-100063626350922/'] },
  colibri: { fb: ['Colibrí La Casa de Piedra Restaurante', 'https://www.facebook.com/colibrirestaurante/'], ig: ['colibrilacasadepiedra', 'https://www.instagram.com/colibrilacasadepiedra/'] },
  bellezaserrana: { fb: ['Artesanías Belleza Serrana', 'https://www.facebook.com/p/Artesan%C3%ADas-Belleza-Serrana-100032396336820/'], ig: ['artesanias_belleza_serrana', 'https://www.instagram.com/artesanias_belleza_serrana/'] },
  manitas: { fb: ['Manitas Artesanas', 'https://www.facebook.com/p/Manitas-Artesanas-100063567307705/'], ig: ['manitasartesanas_xico', 'https://www.instagram.com/manitasartesanas_xico/'] },
  pasillo: { fb: ['El pasillo con olor a barro', 'https://www.facebook.com/elpasilloconolorabarro/'] },
  cafetour: { fb: ['Tour del Café y Cata', 'https://www.facebook.com/p/Tour-del-Caf%C3%A9-y-Cataci%C3%B3n-100063582490882/'] },
  turibus: { ig: ['Turibús de Xicotepec', 'https://www.instagram.com/p/DSdA3nUEeUk/'] },
  ecoadventures: { fb: ['Eco Adventures MX', 'https://www.facebook.com/ecoadventuresmx/'], ig: ['ecoadventuresmx', 'https://www.instagram.com/ecoadventuresmx/'] },
  yolotli: { web: ['ecoturismo-yolotli.ueniweb.com', 'https://ecoturismo-yolotli.ueniweb.com/'] },
};

// Las coordenadas REALES viven en src/data/coordenadas.json ({ "id": [lat, lng] }); se generan con `npm run geocodificar`
// o se escriben a mano. Aquí ya no se inventan posiciones: un lugar sin coordenadas verificadas no se dibuja en el mapa.
export const LUGARES = L.map((l, i) => ({
  ...l,
  titulo: l.titulo || l.nombre,
  horario: horario(i),
  redes: REDES[l.id] || {},
}));

function horario(i) {
  const h = ['8:00 a.m. - 8:00 p.m.', '9:00 a.m. - 7:00 p.m.', '11:00 a.m. - 8:00 p.m.', '12:00 p.m. - 10:00 p.m.', '4:00 p.m. - 10:00 p.m.', '10:00 a.m. - 2:00 p.m.'][i % 6];
  return ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'].map((d) => [d, i % 5 === 3 && d === 'Martes' ? 'Cerrado' : h]);
}
export const buscar = (id) => LUGARES.find((l) => l.id === id);
