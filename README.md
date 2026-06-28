<h1 align="center">QR Oferta</h1>

<h2 align="center">Encontre. Compare. Economize. </h2>

_____
### Hackthon do Sol - Trilha Varejo Alimentar: Experiência híbrida e fidelização do cliente

### Equipe Overcome All

### Participantes:
- Líder: Lucas Matheus de Lima - Desenvolvedor Independente
- Luana Mariele De Lima - Analista de Sucesso do Cliente Pleno
- Fabiano Leocadio Marques - Analista de Dados 
- Yuri Rafael Santos de Araújo - Desenvolvedor Front-End

> **Link de Produção Acessível(Cliente):** [https://qrofertas.site/](https://qrofertas.site/)

> **Link de Produção Acessível(Cliente):** [https://qrofertas.site/?mode=dashboard](https://qrofertas.site/?mode=dashboard)
> *Nota para os avaliadores: O Dashboard do gestor possui uma credencial de autenticação temporária na tela inicial exclusivamente para fins de auditoria e testes desta banca final.*

---

## 📋 1. Visão Geral do Produto
O **QR Oferta** é um ecossistema focado na transformação digital de gôndolas físicas e na recuperação de receitas no varejo alimentar. Atuamos diretamente sobre duas das maiores dores do setor: a **ruptura de estoque** (que gera uma perda média de 7% nas vendas) e o **desperdício operacional por validade** (que compromete até 8% do faturamento das grandes redes).

Nossa solução conecta o cliente fisicamente presente na loja a uma plataforma de fricção zero através da leitura de QR Codes inteligentes espalhados pela loja, convertendo frustração em faturamento real.

---

## 📈 2. Matriz de Escopo (É / Não É — Faz / Não Faz)

| **É** | **Não É** |
| :--- | :--- |
| Uma Web App Mobile-First (PWA) de alta performance e fricção zero. | Um aplicativo nativo tradicional que exige download na Play Store/App Store. |
| Um ecossistema inteligente de conexão entre estoque físico e o cliente. | Um sistema isolado de inventário estático. |
| Uma ferramenta de engajamento, gamificação (selos) e rota de gôndola. | Uma vitrine simples e passiva de panfletos de preços. |

| **Faz** | **Não Faz** |
| :--- | :--- |
| Mapeia rupturas via QR Code e sugere produtos similares com Machine Learning. | Realiza a gestão logística física ou armazenagem do estoque. |
| Traça rotas internas dinâmicas guiando o cliente até o corredor do item. | Processa transações financeiras diretas ou gateway de pagamento. |
| Consolida dados de consumo para fornecer dashboards preditivos ao gestor. | Envia campanhas massivas de SPAM sem relevância de perfil. |

---

## ⚙️ 3. Arquitetura Tecnológica e Stack
Para garantir escalabilidade, respostas em milissegundos e processamento robusto de Big Data (comportamento de compra), nossa arquitetura foi projetada utilizando tecnologias modernas de mercado:

* **Front-end:** Desenvolvimento híbrido reativo utilizando **React** e **Vue.js**, garantindo interfaces ultra rápidas, leves e adaptadas para qualquer dispositivo móvel.
* **Back-end & Infraestrutura:** **Supabase** como BaaS (Backend as a Service), provendo banco de dados PostgreSQL relacional altamente escalável, autenticação segura e sincronização em tempo real.
* **Integração de Dados (Data Pipeline):** Conexão flexível projetada para os grandes ERPs de mercado via ingestão de arquivos **CSV estruturados**, gatilhos por **Webhooks** em tempo real ou integrações diretas via **APIs RESTful**.

---

## 🧠 4. Inteligência Artificial e Machine Learning (Fator GenAI)
Cumprindo as diretrizes de fomento tecnológico do edital, o **QR Oferta** utiliza algoritmos de inteligência de dados divididos em duas grandes vertentes:

1.  **Machine Learning Preditivo (Motor de Similaridade):** Ao processar as compras e interações, nosso modelo mapeia o comportamento de consumo (ex: marcas preferidas, faixa de preço aceitável). Se um item está em falta, a IA calcula instantaneamente o substituto ideal com maior probabilidade de conversão para aquele CPF específico.
2.  **IA Generativa (GenAI) - Retenção de Clientes:** Utilizada na camada de engajamento do cliente e relatórios corporativos. A GenAI personaliza a copy (texto) dos cupons e, em nossa régua de expansão, gera de forma autônoma notificações persuasivas e customizadas no WhatsApp com base no perfil de afinidade e em produtos próximos ao vencimento, maximizando o ROI e evitando o desperdício de alimentos.

---

## 🔄 5. A Jornada do Usuário (Fluxo de Ponta a Ponta)

1.  **O Ponto de Contato:** O cliente chega à gôndola e percebe que o item desejado acabou. Ele aponta a câmera do celular e **escaneia o QR Code** espalhado pela loja.
2.  **Experiência Web (Fricção Zero):** O sistema abre instantaneamente o portal (ou integra-se ao app existente da rede). A tela exibe produtos similares em estoque, as principais ofertas do dia e o **Mapa Interativo da Loja**.
3.  **Localização Ágil:** Através de um sistema de busca inteligente baseado em **números de corredores pré-cadastrados**, o mapa plota a localização atual do usuário e traça a rota exata (ex: indicando o corredor de bebidas), reduzindo o tempo de procura.
4.  **Gamificação e Recompensa:** A interação gera um **cupom de desconto exclusivo** ou acumula **selos/recompensas** de fidelidade na carteira digital do usuário.
5.  **Conversão e Ingestão de Dados:** O cliente apresenta o comprovante do selo ou o código de barras do cupom diretamente no caixa (PDV). A compra é finalizada e o mercado salva uma venda que seria perdida para a concorrência.
6.  **Dashboard do Gestor (Data Lock-in):** Os dados da transação passam pelos modelos de ML, que geram relatórios consolidados sobre rupturas frequentes, comportamento de fluxo e insights estratégicos para que o gerente saiba exatamente como otimizar o estoque e a disposição dos produtos.

---

## 💼 6. Modelo de Negócio Híbrido
Nossa estratégia de monetização garante receita previsível para manter os custos de nuvem da IA e alinhamento total com os ganhos do supermercado:
* **SaaS Recorrente:** Assinatura mensal fixa por loja ativada na plataforma para cobrir infraestrutura de servidores e atualizações.
* **Success Fee:** Taxa percentual sobre o faturamento real recuperado através das vendas validadas pelos cupons e selos do sistema QR Oferta.

---
*Desenvolvido com foco em eficiência, dados e agilidade para o varejo moderno.*