// Marcas organizadas por categoria de produto
const BRAND_MAP = {
  hamburguer:   ['Seara', 'Friboi', 'Sadia', 'Marfrig', 'Perdigão', 'JBS', 'Swift', 'Pampeano', 'Minerva'],
  burger:       ['Seara', 'Friboi', 'Sadia', 'Marfrig', 'Swift', 'Pampeano'],
  carne:        ['Friboi', 'Seara', 'Swift', 'Minerva', 'Marfrig', 'Pampeano', 'JBS'],
  frango:       ['Sadia', 'Seara', 'Perdigão', 'Aurora', 'Pif Paf', 'Macedo', 'Korin'],
  bacon:        ['Sadia', 'Friboi', 'Seara', 'Perdigão', 'Swift', 'Pampeano'],
  presunto:     ['Sadia', 'Perdigão', 'Seara', 'Marba', 'Wilson', 'Aurora'],
  linguica:     ['Sadia', 'Perdigão', 'Seara', 'Aurora', 'Saborama', 'Marba'],
  salsicha:     ['Sadia', 'Seara', 'Perdigão', 'Friboi', 'Suíno Feliz'],
  leite:        ['Itambé', 'Parmalat', 'Nestlé', 'Piracanjuba', 'Italac', 'Tirol', 'Betânia', 'Elegê'],
  queijo:       ['Président', 'Polenghi', 'Sadia', 'Vigor', 'Tirolez', 'Quijano', 'Faixa Azul', 'Catupiry'],
  manteiga:     ['Aviação', 'Itambé', 'Elegê', 'Santa Fé', 'Nestlé', 'Président', 'Letti', 'Qualy'],
  iogurte:      ['Danone', 'Nestlé', 'Itambé', 'Vigor', 'Yoplait', 'Piracanjuba', 'Activia'],
  requeijao:    ['Catupiry', 'Nestlé', 'Sadia', 'Vigor', 'Polenghi', 'Quijano', 'Faixa Azul'],
  pao:          ['Wickbold', 'Seven Boys', 'Pullman', 'Bauducco', 'Bimbo', 'Panco', 'Nutrella'],
  biscoito:     ['Nestlé', 'Bauducco', 'Oreo', 'Piraquê', 'Vitarella', 'Triunfo', 'M. Dias Branco'],
  bolacha:      ['Nestlé', 'Bauducco', 'Piraquê', 'Vitarella', 'Triunfo', 'Oreo'],
  torrada:      ['Bauducco', 'Wickbold', 'Nutrella', 'Seven Boys', 'Marilan'],
  cereal:       ['Nestlé', 'Kellogg\'s', 'Nescau', 'Quaker', 'Granola Native'],
  aveia:        ['Quaker', 'Nestlé', 'Native', 'Mãe Terra', 'Camil'],
  cafe:         ['Pelé', 'Melitta', 'Pilão', '3 Corações', 'Nescafé', 'Café do Ponto', 'Caboclo', 'Moka'],
  achocolatado: ['Nescau', 'Toddy', 'Ovomaltine', 'Farinha Láctea', 'Nescafé', 'Chocomel'],
  refrigerante: ['Coca-Cola', 'Pepsi', 'Guaraná Antarctica', 'Fanta', 'Sprite', 'Kuat', 'Dolly', 'Schweppes'],
  suco:         ['Del Valle', 'Tial', 'Maguary', 'Sufresh', 'Tropicana', 'Kapo', 'Compal'],
  agua:         ['Crystal', 'Bonafont', 'Lindoya', 'São Lourenço', 'Minalba', 'Indaiá', 'Itiquira'],
  cerveja:      ['Brahma', 'Skol', 'Antarctica', 'Heineken', 'Budweiser', 'Corona', 'Stella Artois', 'Devassa'],
  vinho:        ['Casa Valduga', 'Salton', 'Aurora', 'Miolo', 'Don Pascual', 'Concha y Toro'],
  maionese:     ['Hellmann\'s', 'Heinz', 'Arisco', 'Quero', 'Cica', 'Soya', 'Etti'],
  ketchup:      ['Heinz', 'Hellmann\'s', 'Quero', 'Cica', 'Arisco', 'Etti'],
  mostarda:     ['Hemmer', 'French\'s', 'Arisco', 'Heinz', 'Quero', 'Etti'],
  molho:        ['Heinz', 'Arisco', 'Quero', 'Cica', 'Etti', 'Toddynho'],
  azeite:       ['Gallo', 'Carbonell', 'Borges', 'Andorinha', 'Herdade', 'Ybarra', 'Cocinero'],
  vinagre:      ['Minhoto', 'Heinz', 'Della Rosa', 'Castelo', 'Santa Helena'],
  arroz:        ['Camil', 'Tio João', 'Prato Fino', 'Namorado', 'Blue Ville', 'Kicaldo'],
  feijao:       ['Camil', 'Coqueiro', 'Kicaldo', 'Broto Legal', 'Tio João', 'Vapor Suave'],
  massa:        ['Barilla', 'Renata', 'Adria', 'Petybon', 'Basilar', 'Santa Amália', 'Nestlé'],
  macarrao:     ['Barilla', 'Renata', 'Adria', 'Petybon', 'Basilar', 'Nissin'],
  acucar:       ['União', 'Caravelas', 'Dolce', 'São João', 'Guarani', 'Da Barra'],
  farinha:      ['Anaconda', 'Bunge', 'Nordesta', 'Forno de Minas', 'Rosa Branca'],
  oleo:         ['Soya', 'Leve', 'Cocinero', 'Salada', 'Mãe Terra'],
  shampoo:      ['Pantene', 'Seda', 'Dove', 'TRESemmé', 'Elseve', 'Head & Shoulders', 'Pert'],
  sabonete:     ['Dove', 'Lux', 'Palmolive', 'Johnson', 'Protex', 'Rexona', 'Nívea'],
  pasta:        ['Colgate', 'Sorriso', 'Sensodyne', 'Close-Up', 'Oral-B', 'Elmex'],
  creme:        ['Nívea', 'Dove', 'Natura', 'Neutrogena', 'Eucerin', 'Johnson'],
  desodorante:  ['Rexona', 'Dove', 'Nívea', 'Old Spice', 'Gillette', 'Secret'],
  detergente:   ['Ypê', 'Limpol', 'Minuano', 'Veja', 'Salva', 'Brilhante', 'Limpador'],
  sabao:        ['Omo', 'Surf', 'Ariel', 'Brilhante', 'Ypê', 'Tixan'],
  amaciante:    ['Downy', 'Comfort', 'Ypê', 'Mon Bijou', 'Fofo'],
  rato:         ['Sadia', 'Seara', 'Perdigão', 'Friboi'],
}

const ALL_BRANDS = [
  'Nestlé', 'Unilever', 'Friboi', 'Sadia', 'Seara', 'Perdigão',
  'Heinz', 'Hellmann\'s', 'Danone', 'Itambé', 'Coca-Cola', 'Ambev',
  'Camil', 'Bauducco', 'Wickbold', 'BRF', 'Kraft Heinz', 'Colgate',
  'P&G', 'Reckitt', 'Marfrig', 'JBS', 'Minerva', 'Aurora', 'Vigor',
  'Barilla', 'Piraquê', 'Melitta', 'Pilão', '3 Corações',
]

function normalize(str) {
  return str.toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]/g, '')
}

export function getBrandsForProduct(productName) {
  if (!productName || productName.trim().length < 2) return ALL_BRANDS
  const q = normalize(productName)
  for (const [key, brands] of Object.entries(BRAND_MAP)) {
    const k = normalize(key)
    if (q.includes(k) || k.includes(q.slice(0, Math.max(3, k.length - 1)))) return brands
  }
  return ALL_BRANDS
}
