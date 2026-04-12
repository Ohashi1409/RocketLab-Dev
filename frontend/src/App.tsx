import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner'; // Importação do Toaster adicionada aqui
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Catalogo } from './pages/Catalogo';

function App() {
  return (
    <>
      <Toaster richColors position="top-right" />
      
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="produtos" element={<Catalogo />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;