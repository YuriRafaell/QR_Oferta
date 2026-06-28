```mermaid

classDiagram
    class CLIENTE {
        +UUID id_cliente (PK)
        +String nome
        +String whatsapp
        +JSON perfil_consumo
        +registrarAcesso()
    }

    class PRODUTO {
        +UUID id_produto (PK)
        +String nome
        +String categoria
        +Float preco
        +Date data_validade
        +Int estoque_atual
        +verificarDisponibilidade()
    }

    class CORREDOR {
        +Int id_corredor (PK)
        +Int numero_corredor
        +String setor
    }

    class CUPOM_SELO {
        +UUID id_cupom (PK)
        +String codigo_barras
        +String status
        +Date data_emissao
        +validarNoCaixa()
    }

    %% Relacionamentos e Cardinalidades
    CLIENTE "1" -- "*" CUPOM_SELO : Resgata
    PRODUTO "1" -- "*" CUPOM_SELO : Vinculado_a
    CORREDOR "1" -- "*" PRODUTO : Aloca