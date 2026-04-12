import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.pool import StaticPool
from sqlalchemy.orm import sessionmaker

from app.main import app
from app.database import Base, get_db
from app.config import settings

# ========================================
# Configuração do Banco de Dados de Teste
# ========================================
# Cria um banco SQLite temporário na memória RAM
SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, 
    connect_args={"check_same_thread": False},
    poolclass=StaticPool
)

TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# ==================================================
# ADICIONE ESTAS LINHAS AQUI!
# Importando os modelos para o SQLAlchemy "enxergá-los"
# ==================================================
from app.models.produto import Produto
from app.models.pedido import Pedido
from app.models.item_pedido import ItemPedido
from app.models.avaliacao_pedido import AvaliacaoPedido
from app.models.vendedor import Vendedor
from app.models.consumidor import Consumidor

# Cria as tabelas do banco de memória (simulando o Alembic)
Base.metadata.create_all(bind=engine)

# Substitui a função get_db real por esta de teste usando a magia do FastAPI
def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db

# Cria o Cliente de Testes (como se fosse o navegador/frontend)
client = TestClient(app)

# Header com a senha válida (pega direto das configurações)
HEADERS_VALIDOS = {"X-API-Key": settings.API_KEY}


# ========================================
# Testes Automatizados
# ========================================

def test_acesso_sem_senha_deve_falhar():
    """Testa se a API bloqueia requisições sem a API Key"""
    response = client.get("/produtos") # Tentando acessar sem os headers
    assert response.status_code == 401
    assert response.json()["detail"] == "Not authenticated"

def test_criar_produto_com_sucesso():
    """Testa a criação de um novo produto (POST)"""
    produto_teste = {
        "id_produto": "test_123",
        "nome_produto": "Produto de Teste Pytest",
        "categoria_produto": "Testes",
        "peso_produto_gramas": 1000,
        "comprimento_centimetros": 10,
        "altura_centimetros": 10,
        "largura_centimetros": 10
    }
    
    response = client.post("/produto", json=produto_teste, headers=HEADERS_VALIDOS)

    if response.status_code != 201:
        print(f"\n[DEBUG] O Servidor retornou Erro 500. Detalhe: {response.json()}")
    
    assert response.status_code == 201
    assert response.json()["nome_produto"] == "Produto de Teste Pytest"

def test_buscar_produto_existente():
    """Testa se conseguimos buscar o produto recém-criado (GET)"""
    response = client.get("/produto/test_123", headers=HEADERS_VALIDOS)
    
    assert response.status_code == 200
    assert response.json()["id_produto"] == "test_123"
    assert response.json()["categoria_produto"] == "Testes"

def test_deletar_produto():
    """Testa a exclusão do produto e verifica se ele sumiu (DELETE)"""
    # 1. Deleta o produto
    response_delete = client.delete("/produto/test_123", headers=HEADERS_VALIDOS)
    assert response_delete.status_code == 200
    assert "foi deletado com sucesso" in response_delete.json()["message"]
    
    # 2. Tenta buscar de novo e garante que dá erro 404 (Não Encontrado)
    response_get = client.get("/produto/test_123", headers=HEADERS_VALIDOS)
    assert response_get.status_code == 404

# ========================================
# Testes de Exceções e "Caminhos Tristes"
# ========================================

def test_acesso_com_senha_errada_deve_falhar():
    """Testa se a API bloqueia alguém tentando usar uma API Key inventada"""
    headers_errados = {"X-API-Key": "senha_de_hacker_123"}
    response = client.get("/produto/test_123", headers=headers_errados)
    
    assert response.status_code == 401
    assert response.json()["detail"] == "Acesso não autorizado. API Key inválida ou ausente."

def test_buscar_produto_inexistente_deve_retornar_404():
    """Testa a busca por um ID de produto que não existe no banco"""
    response = client.get("/produto/um_id_muito_louco_que_nao_existe", headers=HEADERS_VALIDOS)
    
    assert response.status_code == 404
    assert "não encontrado" in response.json()["detail"].lower()

def test_criar_produto_com_dados_faltando_deve_retornar_422():
    """Testa se o FastAPI (Pydantic) bloqueia a criação se faltarem campos obrigatórios"""
    # Produto sem 'peso_produto_gramas' e sem 'categoria_produto'
    produto_incompleto = {
        "id_produto": "test_incompleto",
        "nome_produto": "Produto Sem Peso"
    }
    
    response = client.post("/produto", json=produto_incompleto, headers=HEADERS_VALIDOS)
    
    # 422 é o código padrão do FastAPI para "Unprocessable Entity" (Dados inválidos)
    assert response.status_code == 422
    # Verifica se a API avisou qual campo está faltando
    mensagem_erro = str(response.json()["detail"])
    assert "peso_produto_gramas" in mensagem_erro or "categoria_produto" in mensagem_erro

def test_deletar_produto_inexistente_deve_retornar_404():
    """Testa se tentar deletar o que já não existe retorna o erro correto"""
    response = client.delete("/produto/id_fantasma_404", headers=HEADERS_VALIDOS)
    
    assert response.status_code == 404