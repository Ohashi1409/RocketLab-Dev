import axios from 'axios';

// Aqui criamos uma "instância" do Axios configurada para o seu backend FastAPI
export const api = axios.create({
  baseURL: 'http://localhost:8000', // O endereço onde o seu FastAPI está rodando
  headers: {
    'Content-Type': 'application/json',
    // Lembra da proteção que fizemos no backend? Aqui está a chave abrindo a porta!
    'X-API-Key': 'bRUZrZuS9aWNU9BJfQvN8i62KYrE7wi6wtu3pXhaD3ZJh6mBZn8TeESTUcmhRt5bR8NDqStgYdQ'
  }
});