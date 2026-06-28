const TODAY = '2026-06-27'

function addDays(dateStr, n) {
  const d = new Date(dateStr)
  d.setDate(d.getDate() + n)
  return d.toISOString().split('T')[0]
}

export const esteiras = [
  { id: 'e1', name: 'Hambúrguer Completo', slug: 'hamburguer' },
  { id: 'e2', name: 'Café da Manhã',       slug: 'cafe_da_manha' },
  { id: 'e3', name: 'Churrasco',           slug: 'churrasco' },
]

export const products = [
  // ── Corredor 1 · Panificados ──────────────────────────────────────────────
  { id: 'p01', name: 'Pão de Hambúrguer Wickbold 8un',      category: 'Panificados', esteira_id: 'e1', price: 6.99,  image: '🍞', keywords: ['pao', 'hamburguer', 'burger'], sponsored: true },
  { id: 'p02', name: 'Pão de Hambúrguer Seven Boys 8un',    category: 'Panificados', esteira_id: 'e1', price: 5.99,  image: '🍞', keywords: ['pao', 'hamburguer', 'burger'] },
  { id: 'p03', name: 'Pão de Hambúrguer Pullman 6un',       category: 'Panificados', esteira_id: 'e1', price: 6.49,  image: '🍞', keywords: ['pao', 'hamburguer', 'burger'] },
  { id: 'p04', name: 'Pão de Forma Integral Wickbold',      category: 'Panificados', esteira_id: 'e2', price: 8.49,  image: '🍞', keywords: ['pao', 'forma', 'integral'], sponsored: true },
  { id: 'p05', name: 'Pão de Forma Tradicional Seven Boys', category: 'Panificados', esteira_id: 'e2', price: 7.49,  image: '🍞', keywords: ['pao', 'forma'] },
  { id: 'p06', name: 'Biscoito Cream Cracker Nestlé 200g',  category: 'Panificados', esteira_id: 'e2', price: 4.99,  image: '🍪', keywords: ['biscoito', 'cracker'] },
  { id: 'p07', name: 'Torrada Tradicional Bauducco 200g',   category: 'Panificados', esteira_id: 'e2', price: 5.99,  image: '🫓', keywords: ['torrada'], sponsored: true },

  // ── Corredor 2 · Carnes e Frios ───────────────────────────────────────────
  { id: 'p08', name: 'Hambúrguer Bovino Seara 400g',        category: 'Carnes', esteira_id: 'e1', price: 18.99, image: '🍔', keywords: ['hamburguer', 'burger', 'carne', 'bovino'], sponsored: true },
  { id: 'p09', name: 'Hambúrguer Bovino Friboi 400g',       category: 'Carnes', esteira_id: 'e1', price: 19.99, image: '🍔', keywords: ['hamburguer', 'burger', 'carne', 'bovino'], sponsored: true },
  { id: 'p10', name: 'Hambúrguer Frango Sadia 300g',        category: 'Carnes', esteira_id: 'e1', price: 14.99, image: '🍔', keywords: ['hamburguer', 'burger', 'frango'] },
  { id: 'p11', name: 'Hambúrguer Smash Marfrig 280g',       category: 'Carnes', esteira_id: 'e1', price: 22.99, image: '🍔', keywords: ['hamburguer', 'burger', 'smash'] },
  { id: 'p12', name: 'Hambúrguer Vegetal Seara 240g',       category: 'Carnes', esteira_id: 'e1', price: 16.99, image: '🍔', keywords: ['hamburguer', 'burger', 'vegetal', 'vegano'], sponsored: true },
  { id: 'p13', name: 'Bacon Defumado Sadia 200g',           category: 'Carnes', esteira_id: 'e1', price: 14.99, image: '🥓', keywords: ['bacon', 'defumado'] },
  { id: 'p14', name: 'Bacon Defumado Friboi 200g',          category: 'Carnes', esteira_id: 'e1', price: 13.49, image: '🥓', keywords: ['bacon', 'defumado'] },
  { id: 'p15', name: 'Presunto Cozido Sadia 200g',          category: 'Frios',  esteira_id: 'e2', price: 11.99, image: '🥩', keywords: ['presunto', 'frios'], sponsored: true },
  { id: 'p16', name: 'Peito de Peru Sadia 200g',            category: 'Frios',  esteira_id: 'e2', price: 13.99, image: '🥩', keywords: ['peru', 'frios'] },

  // ── Corredor 3 · Laticínios ───────────────────────────────────────────────
  { id: 'p17', name: 'Queijo Mussarela Président 150g',     category: 'Laticínios', esteira_id: 'e1', price: 12.50, image: '🧀', keywords: ['queijo', 'mussarela'], sponsored: true },
  { id: 'p18', name: 'Queijo Mussarela Polenghi 150g',      category: 'Laticínios', esteira_id: 'e1', price: 11.99, image: '🧀', keywords: ['queijo', 'mussarela'] },
  { id: 'p19', name: 'Queijo Prato Fatiado Sadia 150g',     category: 'Laticínios', esteira_id: 'e1', price: 11.49, image: '🧀', keywords: ['queijo', 'prato'] },
  { id: 'p20', name: 'Leite Integral Itambé 1L',            category: 'Laticínios', esteira_id: 'e2', price: 5.49,  image: '🥛', keywords: ['leite'], sponsored: true },
  { id: 'p21', name: 'Leite Integral Parmalat 1L',          category: 'Laticínios', esteira_id: 'e2', price: 5.99,  image: '🥛', keywords: ['leite'] },
  { id: 'p22', name: 'Manteiga com Sal Aviação 200g',       category: 'Laticínios', esteira_id: 'e2', price: 8.99,  image: '🧈', keywords: ['manteiga'], sponsored: true },
  { id: 'p23', name: 'Manteiga Sem Sal Itambé 200g',        category: 'Laticínios', esteira_id: 'e2', price: 9.49,  image: '🧈', keywords: ['manteiga'] },
  { id: 'p24', name: 'Iogurte Natural Danone 170g',         category: 'Laticínios', esteira_id: 'e2', price: 3.99,  image: '🥛', keywords: ['iogurte', 'yogurt'], sponsored: true },
  { id: 'p25', name: 'Requeijão Catupiry 200g',             category: 'Laticínios', esteira_id: 'e1', price: 9.99,  image: '🫙', keywords: ['requeijao', 'catupiry'] },

  // ── Corredor 4 · Mercearia / Condimentos ─────────────────────────────────
  { id: 'p26', name: "Maionese Hellmann's 500g",            category: 'Condimentos', esteira_id: 'e1', price: 9.99,  image: '🥣', keywords: ['maionese', 'mayo'], sponsored: true },
  { id: 'p27', name: 'Maionese Heinz 430g',                 category: 'Condimentos', esteira_id: 'e1', price: 8.99,  image: '🥣', keywords: ['maionese', 'mayo'] },
  { id: 'p28', name: "Maionese Hellmann's Defumada 400g",   category: 'Condimentos', esteira_id: 'e1', price: 11.99, image: '🥣', keywords: ['maionese', 'defumada', 'mayo'] },
  { id: 'p29', name: 'Ketchup Heinz 397g',                  category: 'Condimentos', esteira_id: 'e1', price: 8.49,  image: '🥫', keywords: ['ketchup', 'catchup'], sponsored: true },
  { id: 'p30', name: "Ketchup Hellmann's 400g",             category: 'Condimentos', esteira_id: 'e1', price: 7.99,  image: '🥫', keywords: ['ketchup', 'catchup'] },
  { id: 'p31', name: 'Mostarda Hemmer 400g',                category: 'Condimentos', esteira_id: 'e1', price: 5.99,  image: '🫙', keywords: ['mostarda'] },
  { id: 'p32', name: 'Açúcar Cristal União 1kg',            category: 'Mercearia',   esteira_id: 'e2', price: 4.99,  image: '🍬', keywords: ['acucar'], sponsored: true },
  { id: 'p33', name: 'Açúcar Refinado Caravelas 1kg',       category: 'Mercearia',   esteira_id: 'e2', price: 5.49,  image: '🍬', keywords: ['acucar'] },
  { id: 'p34', name: 'Café Pelé Torrado e Moído 500g',      category: 'Mercearia',   esteira_id: 'e2', price: 15.99, image: '☕', keywords: ['cafe'], sponsored: true },
  { id: 'p35', name: 'Café Melitta Torrado e Moído 500g',   category: 'Mercearia',   esteira_id: 'e2', price: 17.99, image: '☕', keywords: ['cafe'] },
  { id: 'p36', name: 'Achocolatado Nescau 400g',            category: 'Mercearia',   esteira_id: 'e2', price: 11.99, image: '🍫', keywords: ['achocolatado', 'nescau'], sponsored: true },
  { id: 'p37', name: 'Achocolatado Toddy 400g',             category: 'Mercearia',   esteira_id: 'e2', price: 10.99, image: '🍫', keywords: ['achocolatado', 'toddy'] },

  // ── Corredor 5 · Hortifruti ───────────────────────────────────────────────
  { id: 'p38', name: 'Tomate Italiano 500g',                category: 'Hortifruti', esteira_id: 'e1', price: 6.99, image: '🍅', keywords: ['tomate'], sponsored: true },
  { id: 'p39', name: 'Alface Crespa Unidade',               category: 'Hortifruti', esteira_id: 'e1', price: 3.99, image: '🥬', keywords: ['alface'] },
  { id: 'p40', name: 'Cebola Roxa 1kg',                     category: 'Hortifruti', esteira_id: 'e3', price: 5.99, image: '🧅', keywords: ['cebola'], sponsored: true },
  { id: 'p41', name: 'Batata Inglesa 1kg',                  category: 'Hortifruti', esteira_id: 'e3', price: 7.99, image: '🥔', keywords: ['batata'] },
  { id: 'p42', name: 'Limão Siciliano Unidade',             category: 'Hortifruti', esteira_id: 'e3', price: 1.99, image: '🍋', keywords: ['limao'] },
  { id: 'p43', name: 'Banana Prata 1kg',                    category: 'Hortifruti', esteira_id: 'e2', price: 4.99, image: '🍌', keywords: ['banana'], sponsored: true },

  // ── Corredor 6 · Bebidas ──────────────────────────────────────────────────
  { id: 'p44', name: 'Coca-Cola 2L',                        category: 'Bebidas', esteira_id: 'e1', price: 9.99,  image: '🥤', keywords: ['coca', 'cola', 'refrigerante'], sponsored: true },
  { id: 'p45', name: 'Pepsi 2L',                            category: 'Bebidas', esteira_id: 'e1', price: 8.99,  image: '🥤', keywords: ['pepsi', 'cola', 'refrigerante'] },
  { id: 'p46', name: 'Guaraná Antarctica 2L',               category: 'Bebidas', esteira_id: 'e1', price: 8.49,  image: '🥤', keywords: ['guarana', 'refrigerante'], sponsored: true },
  { id: 'p47', name: 'Suco Del Valle Laranja 1L',           category: 'Bebidas', esteira_id: 'e2', price: 9.99,  image: '🍊', keywords: ['suco', 'laranja'], sponsored: true },
  { id: 'p48', name: 'Suco Tial Uva 1L',                    category: 'Bebidas', esteira_id: 'e2', price: 8.49,  image: '🍇', keywords: ['suco', 'uva'] },
  { id: 'p49', name: 'Água Mineral Crystal 1.5L',           category: 'Bebidas', esteira_id: 'e2', price: 2.99,  image: '💧', keywords: ['agua'] },
]

export const stock = [
  // Corredor 1 - Panificados
  { product_id: 'p01', corredor: 1, quantity: 45, expiration_date: addDays(TODAY, 30)  },
  { product_id: 'p02', corredor: 1, quantity: 32, expiration_date: addDays(TODAY, 25)  },
  { product_id: 'p03', corredor: 1, quantity: 8,  expiration_date: addDays(TODAY, 3)   }, // ⚠️
  { product_id: 'p04', corredor: 1, quantity: 28, expiration_date: addDays(TODAY, 20)  },
  { product_id: 'p05', corredor: 1, quantity: 35, expiration_date: addDays(TODAY, 15)  },
  { product_id: 'p06', corredor: 1, quantity: 50, expiration_date: addDays(TODAY, 120) },
  { product_id: 'p07', corredor: 1, quantity: 22, expiration_date: addDays(TODAY, 90)  },
  // Corredor 2 - Carnes e Frios
  { product_id: 'p08', corredor: 2, quantity: 8,  expiration_date: addDays(TODAY, 2)   }, // ⚠️
  { product_id: 'p09', corredor: 2, quantity: 12, expiration_date: addDays(TODAY, 5)   }, // ⚠️
  { product_id: 'p10', corredor: 2, quantity: 18, expiration_date: addDays(TODAY, 10)  },
  { product_id: 'p11', corredor: 2, quantity: 6,  expiration_date: addDays(TODAY, 3)   }, // ⚠️
  { product_id: 'p12', corredor: 2, quantity: 10, expiration_date: addDays(TODAY, 30)  },
  { product_id: 'p13', corredor: 2, quantity: 20, expiration_date: addDays(TODAY, 30)  },
  { product_id: 'p14', corredor: 2, quantity: 15, expiration_date: addDays(TODAY, 25)  },
  { product_id: 'p15', corredor: 2, quantity: 25, expiration_date: addDays(TODAY, 7)   }, // ⚠️
  { product_id: 'p16', corredor: 2, quantity: 18, expiration_date: addDays(TODAY, 7)   }, // ⚠️
  // Corredor 3 - Laticínios
  { product_id: 'p17', corredor: 3, quantity: 12, expiration_date: addDays(TODAY, 3)   }, // ⚠️
  { product_id: 'p18', corredor: 3, quantity: 20, expiration_date: addDays(TODAY, 15)  },
  { product_id: 'p19', corredor: 3, quantity: 16, expiration_date: addDays(TODAY, 12)  },
  { product_id: 'p20', corredor: 3, quantity: 50, expiration_date: addDays(TODAY, 7)   }, // ⚠️
  { product_id: 'p21', corredor: 3, quantity: 45, expiration_date: addDays(TODAY, 7)   }, // ⚠️
  { product_id: 'p22', corredor: 3, quantity: 30, expiration_date: addDays(TODAY, 45)  },
  { product_id: 'p23', corredor: 3, quantity: 22, expiration_date: addDays(TODAY, 40)  },
  { product_id: 'p24', corredor: 3, quantity: 14, expiration_date: addDays(TODAY, 6)   }, // ⚠️
  { product_id: 'p25', corredor: 3, quantity: 18, expiration_date: addDays(TODAY, 30)  },
  // Corredor 4 - Mercearia
  { product_id: 'p26', corredor: 4, quantity: 30, expiration_date: addDays(TODAY, 180) },
  { product_id: 'p27', corredor: 4, quantity: 25, expiration_date: addDays(TODAY, 180) },
  { product_id: 'p28', corredor: 4, quantity: 5,  expiration_date: addDays(TODAY, 4)   }, // ⚠️
  { product_id: 'p29', corredor: 4, quantity: 40, expiration_date: addDays(TODAY, 365) },
  { product_id: 'p30', corredor: 4, quantity: 35, expiration_date: addDays(TODAY, 365) },
  { product_id: 'p31', corredor: 4, quantity: 20, expiration_date: addDays(TODAY, 180) },
  { product_id: 'p32', corredor: 4, quantity: 60, expiration_date: addDays(TODAY, 730) },
  { product_id: 'p33', corredor: 4, quantity: 55, expiration_date: addDays(TODAY, 730) },
  { product_id: 'p34', corredor: 4, quantity: 40, expiration_date: addDays(TODAY, 365) },
  { product_id: 'p35', corredor: 4, quantity: 32, expiration_date: addDays(TODAY, 365) },
  { product_id: 'p36', corredor: 4, quantity: 5,  expiration_date: addDays(TODAY, 4)   }, // ⚠️
  { product_id: 'p37', corredor: 4, quantity: 18, expiration_date: addDays(TODAY, 180) },
  // Corredor 5 - Hortifruti
  { product_id: 'p38', corredor: 5, quantity: 15, expiration_date: addDays(TODAY, 5)   }, // ⚠️
  { product_id: 'p39', corredor: 5, quantity: 6,  expiration_date: addDays(TODAY, 1)   }, // ⚠️
  { product_id: 'p40', corredor: 5, quantity: 20, expiration_date: addDays(TODAY, 10)  },
  { product_id: 'p41', corredor: 5, quantity: 25, expiration_date: addDays(TODAY, 20)  },
  { product_id: 'p42', corredor: 5, quantity: 30, expiration_date: addDays(TODAY, 7)   }, // ⚠️
  { product_id: 'p43', corredor: 5, quantity: 40, expiration_date: addDays(TODAY, 10)  },
  // Corredor 6 - Bebidas
  { product_id: 'p44', corredor: 6, quantity: 60, expiration_date: addDays(TODAY, 365) },
  { product_id: 'p45', corredor: 6, quantity: 45, expiration_date: addDays(TODAY, 365) },
  { product_id: 'p46', corredor: 6, quantity: 50, expiration_date: addDays(TODAY, 365) },
  { product_id: 'p47', corredor: 6, quantity: 28, expiration_date: addDays(TODAY, 90)  },
  { product_id: 'p48', corredor: 6, quantity: 22, expiration_date: addDays(TODAY, 90)  },
  { product_id: 'p49', corredor: 6, quantity: 80, expiration_date: addDays(TODAY, 180) },
]
