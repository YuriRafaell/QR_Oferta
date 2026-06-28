# 📑 Estórias do Usuário - Projeto QR Oferta

Este documento mapeia as necessidades e comportamentos das duas personas centrais do ecossistema QR Oferta: o **Cliente (Usuário Final)** e o **Gestor do Mercado**.

---

## 👤 1. Visão do Cliente (Usuário Final)

### **Estória 1: Acesso de Fricção Zero via QR Code**
* **Como** cliente do mercado,
* **Desejo** escanear o QR Code impresso na etiqueta da gôndola física,
* **Para que** eu possa acessar a aplicação web instantaneamente pelo celular, sem a barreira de precisar baixar um aplicativo na Google Play ou App Store.
* **Critérios de Aceitação:**
  * A leitura do QR Code deve redirecionar o usuário diretamente para a URL correta do produto ou seção na Web App.
  * O carregamento inicial da página deve ser ultra rápido (otimizado para redes móveis 4G/5G).

### **Estória 2: Personalização e Perfil de Consumo**
* **Como** cliente do mercado,
* **Desejo** realizar o cadastro/login rápido da minha conta vinculada ao meu app da loja,
* **Para que** o sistema salve minhas preferências, histórico de escaneamento e possa gerar ofertas altamente personalizadas baseadas no meu perfil.
* **Critérios de Aceitação:**
  * O login social deve ser concluído em no máximo dois cliques.
  * O sistema deve armazenar de forma segura as preferências de categorias do usuário (ex: mercearia, bebidas, hortifrúti).

### **Estória 3: Busca por Alternativas Inteligentes (Ruptura)**
* **Como** cliente do mercado,
* **Desejo** visualizar sugestões de produtos similares e disponíveis caso o item que eu procurava na prateleira tenha esgotado,
* **Para que** eu não saia frustrado e consiga resolver minha necessidade de compra no mesmo momento.
* **Critérios de Aceitação:**
  * O motor de Machine Learning deve listar produtos similares ordenados por relevância (marca próxima, preço equivalente ou mesma categoria).
  * O status do estoque do produto sugerido deve ser validado em tempo real.

### **Estória 4: Alerta de Reposição via WhatsApp**
* **Como** cliente do mercado,
* **Desejo** ativar um alerta de reposição para um produto que está totalmente esgotado,
* **Para que** eu seja notificado de forma automatizada pelo WhatsApp assim que o item der entrada no estoque físico da loja.
* **Critérios de Aceitação:**
  * O botão de "Ativar Alerta" deve capturar o ID do produto e o número de WhatsApp do cliente.
  * O disparo da mensagem deve ocorrer assim que o ERP atualizar a quantidade do item para maior que zero.

### **Estória 5: Mapa Interativo e Rota Interna (Agilidade)**
* **Como** cliente do mercado,
* **Desejo** visualizar o mapa interno da loja indicando o corredor exato onde estou e a rota até o produto recomendado,
* **Para que** eu encontre o item rapidamente sem ficar desorientado nos corredores.
* **Critérios de Aceitação:**
  * O sistema de busca (ex: pesquisar "Coca-Cola") deve destacar o setor de bebidas no mapa.
  * A rota deve ser gerada dinamicamente com base no número do corredor pré-cadastrado associado ao QR Code escaneado.

### **Estória 6: Gamificação e Resgate de Cupons/Selos**
* **Como** cliente do mercado,
* **Desejo** visualizar e coletar cupons de desconto ou selos de fidelidade ao aceitar as sugestões da plataforma,
* **Para que** eu possa apresentar o comprovante/código de barras diretamente no caixa (PDV) e validar meu benefício.
* **Critérios de Aceitação:**
  * Os cupons devem gerar um código identificável ou código de barras escaneável pelo leitor do caixa.
  * O sistema deve exibir claramente a data de validade e o regulamento do cupom na tela do celular.

---

## 🏢 2. Visão do Gestor do Mercado

### **Estória 7: Painel Administrativo Seguro**
* **Como** gestor do mercado,
* **Desejo** fazer login em um painel administrativo seguro utilizando credenciais específicas,
* **Para que** eu possa gerenciar as configurações da unidade, acompanhar as métricas e garantir a segurança dos dados gerenciais.
* **Critérios de Aceitação:**
  * A tela de login deve conter tratamento de erros para credenciais inválidas.
  * Para fins de avaliação técnica do hackathon, o painel deve exibir um aviso claro com dados de teste para os jurados.

### **Estória 8: Integração Flexível de Estoque (ERP)**
* **Como** gestor do mercado,
* **Desejo** integrar o sistema de inventário da loja com a aplicação (via upload de CSV, Webhooks ou APIs),
* **Para que** o QR Oferta cruze automaticamente os dados de quantidade, validade e sazonalidade das mercadorias.
* **Critérios de Aceitação:**
  * O sistema deve aceitar arquivos CSV estruturados contendo colunas como `ID_Produto`, `Nome`, `Estoque_Atual` e `Data_Validade`.
  * As atualizações via API ou Webhooks devem refletir instantaneamente nas sugestões dadas aos clientes.

### **Estória 9: Monitoramento de Demanda Invisível em Tempo Real**
* **Como** gestor do mercado,
* **Desejo** visualizar um relatório em tempo real de quais produtos os clientes estão escaneando e não estão encontrando nas gôndolas (ruptura),
* **Para que** eu possa acionar a equipe de reposição interna imediatamente antes que a quebra operacional aumente.
* **Critérios de Aceitação:**
  * O dashboard deve exibir um ranking visual dos produtos com maior índice de escaneamento por falta.
  * O painel deve calcular o valor estimado de receita que está sendo salva ou perdida por hora na loja.

### **Estória 10: Escoamento Preditivo de Produtos Próximos ao Vencimento**
* **Como** gestor do mercado,
* **Desejo** que a IA identifique itens com data de validade próxima e dispare alertas de ofertas hiper-direcionadas para a base de clientes com o perfil de compra ideal,
* **Para que** o estoque seja escoado rapidamente, reduzindo o desperdício de alimentos de 8% para próximo de zero.
* **Critérios de Aceitação:**
  * O algoritmo deve filtrar os produtos com menos de X dias para o vencimento.
  * A inteligência gerativa deve formatar mensagens automatizadas atrativas contendo o cupom de desconto para envio futuro via canais integrados (WhatsApp).