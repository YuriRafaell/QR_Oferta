```mermaid

graph TD
    %% Atores
    Cliente((👤 Cliente))
    
    %% Fronteiras (Boundaries)
    Cam["📷 Leitor/Câmera (Fronteira)"]
    InterfaceWeb["📱 WebApp /qrofertas.site (Fronteira)"]
    TelaMapa["📍 Tela do Mapa da Loja (Fronteira)"]
    TelaCupom["🎟️ Tela de Cupom/Selo (Fronteira)"]
    
    %% Controles (Logics)
    CtrlURL("(c) Processador de URL/QR")
    CtrlML("(c) Motor de Similaridade ML")
    CtrlRota("(c) Calculador de Rota")
    CtrlCupom("(c) Gerador de Código/Selo")
    
    %% Entidades (Entities)
    DbEstoque[("🗄️ Supabase: Estoque/Produtos")]
    DbCupons[("🗄️ Supabase: Registro de Cupons")]

    %% Fluxos de Comunicação
    Cliente -->|Escaneia QR Code| Cam
    Cam --> CtrlURL
    CtrlURL --> InterfaceWeb
    
    InterfaceWeb -->|Requisita Similares| CtrlML
    CtrlML <-->|Consulta Disponibilidade| DbEstoque
    CtrlML -->|Renderiza Alternativas| InterfaceWeb
    
    InterfaceWeb -->|Seleciona Produto| CtrlRota
    CtrlRota -->|Mapeia Corredor| TelaMapa
    
    TelaMapa -->|Confirma Resgate| CtrlCupom
    CtrlCupom -->|Registra| DbCupons
    CtrlCupom -->|Exibe Código| TelaCupom