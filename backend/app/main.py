import os
import sys
import uuid

# Força o Python a reconhecer a pasta 'backend' como a raiz do projeto
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Import das outras dependências 
from fastapi import FastAPI, Depends, HTTPException, Query, status
from fastapi.security import APIKeyHeader
from fastapi.middleware.cors import CORSMiddleware

from sqlalchemy import func 
from sqlalchemy.orm import Session

from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime 

# Import das modelos necessários
from app.database import get_db 
from app.models.pedido import Pedido
from app.models.produto import Produto
from app.models.vendedor import Vendedor
from app.models.consumidor import Consumidor
from app.models.item_pedido import ItemPedido
from app.models.avaliacao_pedido import AvaliacaoPedido

# Lendo variáveis de ambiente para autenticar rotas
from dotenv import load_dotenv

load_dotenv()

# ========================================
# Função de autenticação das rotas
# ========================================
TOKEN_AUTENTICACAO = os.getenv("API_KEY")

# Define que o frontend terá de enviar um Header chamado "X-API-Key"
header_scheme = APIKeyHeader(name="X-API-Key", auto_error=True)

def verificar_api_key(api_key_recebida: str = Depends(header_scheme)):
    if api_key_recebida != TOKEN_AUTENTICACAO:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Acesso não autorizado. API Key inválida ou ausente.",
        )
    return api_key_recebida

# Inicializando o FastAPI
app = FastAPI(
    title="Sistema de Compras Online",
    description="API para gerenciamento de pedidos, produtos, consumidores e vendedores.",
    version="1.0.0",
    dependencies=[Depends(verificar_api_key)]
)

# Adicionando Middleware pra que o Front-end consiga se comunicar apropriadamente com o Back
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"], 
    allow_headers=["*"],
)

# ========================================
# Models - Produtos
# ========================================
class ProdutoBase(BaseModel):
    id_produto: str
    nome_produto: str
    categoria_produto: str
    peso_produto_gramas: Optional[float] = None
    comprimento_centimetros: Optional[float] = None
    altura_centimetros: Optional[float] = None
    largura_centimetros: Optional[float] = None

class ProdutoCreate(BaseModel):
    nome_produto: str
    categoria_produto: str
    peso_produto_gramas: Optional[float] = None
    comprimento_centimetros: Optional[float] = None
    altura_centimetros: Optional[float] = None
    largura_centimetros: Optional[float] = None

class ProdutoUpdate(BaseModel):
    nome_produto: Optional[str] = None
    categoria_produto: Optional[str] = None
    peso_produto_gramas: Optional[float] = None
    comprimento_centimetros: Optional[float] = None
    altura_centimetros: Optional[float] = None
    largura_centimetros: Optional[float] = None

class ProdutoResponse(ProdutoBase):
    id_produto: str
    model_config = {"from_attributes": True}

class ProdutoBemAvaliadoResponse(BaseModel):
    id_produto: str
    nome_produto: str
    total_vendas: int
    media_avaliacoes: float
    score: float

# ========================================
# Models - Avaliaçao
# ========================================
# Schema para formatar como uma avaliação vai aparecer na resposta
class AvaliacaoResponse(BaseModel):
    id_avaliacao: str
    avaliacao: int
    titulo_comentario: Optional[str] = None
    comentario: Optional[str] = None
    data_comentario: Optional[datetime] = None
    model_config = {"from_attributes": True}

# Schema para a nova rota, que herda tudo de ProdutoResponse e adiciona os extras
class ProdutoDetalhadoResponse(ProdutoResponse):
    total_vendas: int
    media_avaliacoes: float
    avaliacoes: List[AvaliacaoResponse]

# ========================================
# Models para o Dashboard 
# ========================================
class DashboardResumoResponse(BaseModel):
    total_produtos: int
    total_vendas: int
    media_geral_avaliacoes: float

class ProdutoTopVendasResponse(BaseModel):
    id_produto: str
    nome_produto: str
    total_vendas: int

class VendedorTopResponse(BaseModel):
    nome_vendedor: str
    total_vendas: int

class ConsumidorTopResponse(BaseModel):
    nome_consumidor: str
    total_pedidos: int

class StatusPedidoResponse(BaseModel):
    status: str
    quantidade: int

# ========================================
# Rotas - Manipulação de Produtos
# ========================================
@app.get("/", tags=["Health"])
def health_check():
    return {"status": "ok", "message": "API rodando com sucesso!"}

@app.get("/produtos", response_model=List[ProdutoResponse], tags=["Manipulação - Produtos"])
def lista_produtos(
    db: Session = Depends(get_db),
    skip: int = Query(0, description="Quantos registros pular (paginação)"),
    limit: int = Query(10, description="Limite de registros retornados"),
    busca: Optional[str] = Query(None, description="Buscar por nome do produto")
):
    """
    Lista os produtos do catálogo. Inclui paginação dos produtos.
    Permite listagem dos produtos baseado em seu nome
    """
    try:
        query = db.query(Produto)    

        if busca:
            query = query.filter((Produto.nome_produto.contains(busca)))

        produtos = query.offset(skip).limit(limit).all()
        return produtos
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno no servidor: {str(e)}")

@app.get("/produtos/{id_produto}", response_model=ProdutoResponse, tags=["Manipulação - Produtos"])
def lista_produto_especifico(
    id_produto: str,
    db: Session = Depends(get_db),
):
    """
    Lista um produto baseado em seu id.
    Caso seja o id, ele deve retornar apenas um único produto
    """
    try:
        produto = db.query(Produto).filter(Produto.id_produto == id_produto).first()
        
        if not produto:
            raise HTTPException(status_code=404, detail="Produto não encontrado")
            
        return produto
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno no servidor: {str(e)}")
    
@app.get("/produtos/{id_produto}/detalhes", response_model=ProdutoDetalhadoResponse, tags=["Manipulação - Produtos"])
def detalhes_produto(id_produto: str, db: Session = Depends(get_db)):
    """
    Retorna os detalhes completos de um produto: vendas totais, média de notas e lista de avaliações.
    """
    try:
        produto = db.query(Produto).filter(Produto.id_produto == id_produto).first()
        if not produto:
            raise HTTPException(status_code=404, detail="Produto não encontrado")

        total_vendas = db.query(func.count(ItemPedido.id_item))\
            .filter(ItemPedido.id_produto == id_produto).scalar() or 0
        
        media = db.query(func.avg(AvaliacaoPedido.avaliacao))\
            .join(ItemPedido, AvaliacaoPedido.id_pedido == ItemPedido.id_pedido)\
            .filter(ItemPedido.id_produto == id_produto).scalar() or 0.0

        avaliacoes = db.query(AvaliacaoPedido)\
            .join(ItemPedido, AvaliacaoPedido.id_pedido == ItemPedido.id_pedido)\
            .filter(ItemPedido.id_produto == id_produto).all()

        resposta = produto.__dict__.copy()
        resposta["total_vendas"] = total_vendas
        resposta["media_avaliacoes"] = round(media, 2)
        resposta["avaliacoes"] = avaliacoes

        return resposta

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno no servidor: {str(e)}")

@app.post("/produtos", response_model=ProdutoResponse, status_code=201, tags=["Manipulação - Produtos"])
def adiciona_produto(produto: ProdutoCreate, db: Session = Depends(get_db)):
    try:
        novo_id = uuid.uuid4().hex
        
        produto_existente = db.query(Produto).filter(Produto.id_produto == novo_id).first()
        if produto_existente:
            raise HTTPException(status_code=400, detail="Já existe um produto cadastrado com este ID.")
        
        dados_novo_produto = produto.model_dump()
        dados_novo_produto["id_produto"] = novo_id

        novo_produto = Produto(**dados_novo_produto)
        db.add(novo_produto)
        db.commit()
        db.refresh(novo_produto)
        
        return novo_produto

    except HTTPException:
        raise 
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno no servidor: {str(e)}")

@app.delete("/produtos/{id_produto}", tags=["Manipulação - Produtos"])
def remove_produto(id_produto: str, db: Session = Depends(get_db)):
    try:
        produto = db.query(Produto).filter(Produto.id_produto == id_produto).first()
        if not produto:
            raise HTTPException(status_code=404, detail="Produto não encontrado.")
        
        db.delete(produto)
        db.commit()
        
        return {"message": f"Produto com ID {id_produto} foi deletado com sucesso!"}

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno no servidor: {str(e)}")


@app.put("/produtos/{id_produto}", response_model=ProdutoResponse, tags=["Manipulação - Produtos"])
def atualiza_produto(id_produto: str, produto_atualizado: ProdutoCreate, db: Session = Depends(get_db)):
    try:
        produto = db.query(Produto).filter(Produto.id_produto == id_produto).first()
        if not produto:
            raise HTTPException(status_code=404, detail="Produto não encontrado.")
        
        for key, value in produto_atualizado.model_dump().items():
            setattr(produto, key, value)
            
        db.commit()
        db.refresh(produto)
        
        return produto

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno no servidor: {str(e)}")


@app.patch("/produtos/{id_produto}", response_model=ProdutoResponse, tags=["Manipulação - Produtos"])
def atualiza_parte_produto(id_produto: str, produto_atualizado: ProdutoUpdate, db: Session = Depends(get_db)):
    try:
        produto = db.query(Produto).filter(Produto.id_produto == id_produto).first()
        if not produto:
            raise HTTPException(status_code=404, detail="Produto não encontrado.")
        
        dados_atualizacao = produto_atualizado.model_dump(exclude_unset=True)
        
        for key, value in dados_atualizacao.items():
            setattr(produto, key, value)
            
        db.commit()
        db.refresh(produto)
        
        return produto

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno no servidor: {str(e)}")
    
@app.get("/categorias", response_model=List[str], tags=["Manipulação - Produtos"])
def listar_categorias(db: Session = Depends(get_db)):
    """
    Varre o banco de dados e retorna uma lista simples com todas as categorias únicas que existem.
    Ideal para preencher uma caixa de seleção (dropdown) de filtros no ecrã do utilizador.
    """
    try:
        categorias = db.query(Produto.categoria_produto).distinct().filter(Produto.categoria_produto != None).all()
        
        return [c[0] for c in categorias]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno no servidor: {str(e)}")

# ========================================
# Rotas - Dashboard e Inteligência de Negócio
# ========================================

@app.get("/dashboard/resumo", response_model=DashboardResumoResponse, tags=["Dashboard"])
def resumo_dashboard(db: Session = Depends(get_db)):
    """
    Retorna os grandes números da loja para os 'cards' principais do painel de controlo.
    """
    try:
        total_produtos = db.query(func.count(Produto.id_produto)).scalar() or 0
        total_vendas = db.query(func.count(ItemPedido.id_item)).scalar() or 0
        media_avaliacoes = db.query(func.avg(AvaliacaoPedido.avaliacao)).scalar() or 0.0

        return {
            "total_produtos": total_produtos,
            "total_vendas": total_vendas,
            "media_geral_avaliacoes": round(media_avaliacoes, 2)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno no servidor: {str(e)}")
    
@app.get("/dashboard/top-vendedores", response_model=List[VendedorTopResponse], tags=["Dashboard"])
def top_vendedores(limite: int = Query(5, description="Quantos vendedores deseja listar?"), db: Session = Depends(get_db)):
    """
    Retorna os vendedores com maior volume de itens vendidos.
    Cruza a tabela de Vendedores com Itens do Pedido.
    """
    try:
        resultados = db.query(
            Vendedor.nome_vendedor,
            func.count(ItemPedido.id_item).label('total_vendas')
        ).join(ItemPedido, Vendedor.id_vendedor == ItemPedido.id_vendedor)\
         .group_by(Vendedor.id_vendedor, Vendedor.nome_vendedor)\
         .order_by(func.count(ItemPedido.id_item).desc())\
         .limit(limite).all()

        return [{"nome_vendedor": r.nome_vendedor, "total_vendas": r.total_vendas} for r in resultados]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno no servidor: {str(e)}")

@app.get("/dashboard/top-consumidores", response_model=List[ConsumidorTopResponse], tags=["Dashboard"])
def top_consumidores(limite: int = Query(5, description="Quantos consumidores deseja listar?"), db: Session = Depends(get_db)):
    """
    Retorna os consumidores que fizeram a maior quantidade de pedidos.
    Cruza a tabela de Consumidores com Pedidos.
    """
    try:
        resultados = db.query(
            Consumidor.nome_consumidor,
            func.count(Pedido.id_pedido).label('total_pedidos')
        ).join(Pedido, Consumidor.id_consumidor == Pedido.id_consumidor)\
         .group_by(Consumidor.id_consumidor, Consumidor.nome_consumidor)\
         .order_by(func.count(Pedido.id_pedido).desc())\
         .limit(limite).all()

        return [{"nome_consumidor": r.nome_consumidor, "total_pedidos": r.total_pedidos} for r in resultados]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno no servidor: {str(e)}")

@app.get("/dashboard/status-pedidos", response_model=List[StatusPedidoResponse], tags=["Dashboard"])
def status_pedidos(db: Session = Depends(get_db)):
    """
    Agrupa os pedidos pelo seu status (entregue, cancelado, enviado, etc).
    Excelente para criar um gráfico de pizza (Pie Chart)!
    """
    try:
        resultados = db.query(
            Pedido.status,
            func.count(Pedido.id_pedido).label('quantidade')
        ).group_by(Pedido.status)\
         .order_by(func.count(Pedido.id_pedido).desc()).all()

        return [{"status": r.status, "quantidade": r.quantidade} for r in resultados]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno no servidor: {str(e)}")
    
@app.get("/dashboard/produtos-bem-avaliados", response_model=List[ProdutoBemAvaliadoResponse], tags=["Dashboard"])
def produtos_bem_avaliados(limite: int = Query(5, description="Quantos produtos deseja listar?"), db: Session = Depends(get_db)):
    """
    Retorna os produtos de maior sucesso baseado no Score (Média de Avaliações * Total de Vendas).
    """
    try:
        resultados = db.query(
            Produto.id_produto,
            Produto.nome_produto,
            func.count(ItemPedido.id_item).label('total_vendas'),
            func.coalesce(func.avg(AvaliacaoPedido.avaliacao), 0).label('media_avaliacoes')
        ).join(ItemPedido, Produto.id_produto == ItemPedido.id_produto)\
         .outerjoin(AvaliacaoPedido, ItemPedido.id_pedido == AvaliacaoPedido.id_pedido)\
         .group_by(Produto.id_produto, Produto.nome_produto)\
         .all()

        produtos_score = []
        for r in resultados:
            score = r.media_avaliacoes * r.total_vendas
            produtos_score.append({
                "id_produto": r.id_produto,
                "nome_produto": r.nome_produto,
                "total_vendas": r.total_vendas,
                "media_avaliacoes": round(r.media_avaliacoes, 2),
                "score": round(score, 2)
            })

        # Ordena os produtos do maior Score para o menor
        produtos_score.sort(key=lambda x: x["score"], reverse=True)
        
        return produtos_score[:limite]
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno no servidor: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)