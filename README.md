# 🚀 RocketLab - E-commerce Intelligence Platform (Visagio Case)

![Python](https://img.shields.io/badge/python-3.10+-blue.svg)
![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-009688.svg)
![React](https://img.shields.io/badge/React-18.0+-61DAFB.svg)
![Yarn](https://img.shields.io/badge/Yarn-1.22+-2C8EBB.svg)
![Status](https://img.shields.io/badge/Status-Finalizado-success)

## 📌 Sobre o Projeto
 Foi desenvolvida uma plataforma de gerenciamento de e-commerce desenvolvida para o case **Visagio Rocket Lab 2026**. O sistema utiliza uma stack moderna com **FastAPI** no backend e **React + TypeScript** no frontend para gerenciar catálogos, vendas e métricas de desempenho.

## ✨ Diferenciais de Engenharia
* **Real-time Polling:** Sincronização automática via background a cada 30 segundos.
* **Score Analítico:** Algoritmo proprietário para ranking de sucesso de produtos.
* **Deep Engineering Theme:** Interface Dark Mode otimizada para monitoramento de clusters.
* **Interatividade Analítica:** Gráficos com foco dinâmico entre legenda e fatias de dados.

## 🏛️ Estrutura de Diretórios
```text
rocketlab/
├── backend/             # API Python (FastAPI)
│   ├── app/
│   │   ├── models/      # SQLAlchemy ORM Models
│   │   ├── routes/      # Endpoints da API
│   │   └── main.py      # Entry point
│   └── requirements.txt # Registro de todas as dependências venv
├── frontend/            # Interface Web (Vite + React)
│   ├── src/
│   │   ├── components/  # Atomic components (Modais, Tabelas)
│   │   └── pages/       # Dashboard e Catálogo
│   └── package.json     # Registro de todas as dependências Yarn
```

## 📦 Gestão de Dependências (Crucial)

Para que o projeto rode perfeitamente, foram instaladas diversas bibliotecas específicas para suporte a gráficos, ícones e feedbacks visuais.

### Backend (Python/Venv)
As principais dependências instaladas incluem:
* `fastapi` e `uvicorn`: Para o servidor de alta performance.
* `sqlalchemy` e `alembic`: Para gestão e migração do banco SQLite.
* `python-dotenv`: Para gestão de chaves de API e variáveis de ambiente.
* `pytest` e `httpx`: Para a suíte de testes automatizados.

### Frontend (Yarn)
As principais dependências instaladas incluem:
* `recharts`: Para a renderização dos gráficos do Dashboard.
* `lucide-react`: Para a biblioteca de ícones técnicos.
* `sonner`: Para o sistema de notificações (toasts) de alta qualidade.
* `axios`: Para comunicação assíncrona com a API.
* `tailwind-merge` e `clsx`: Para gestão dinâmica de classes CSS.

---

### ⚙️ Como executar o projeto localmente (Versão NPM)

### 1. Configurando o Backend (Python)
> **Nota:** Certifique-se de estar com o ambiente virtual (venv) ativado antes de instalar as dependências.

```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Instalando as dependências registradas
pip install -r requirements.txt
```

Crie o arquivo `.env` na pasta `backend` com sua credencial:
```env
API_KEY=sua_chave_segura
```

Inicie o servidor FastAPI:
```bash
uvicorn app.main:app --reload
```

### 2. Configurando o Frontend (React + Vite)
Como este projeto utiliza o **NPM** para gestão de pacotes, siga os comandos abaixo:

```bash
cd frontend

# Instalando todas as dependências do package.json
# Este comando lerá seu package-lock.json para replicar o ambiente exato
npm install
```

Crie o arquivo `.env` na pasta `frontend`:
```env
VITE_API_KEY=sua_chave_segura
VITE_API_URL=http://localhost:8000
```

Inicie a aplicação em modo de desenvolvimento:
```bash
npm run dev
```