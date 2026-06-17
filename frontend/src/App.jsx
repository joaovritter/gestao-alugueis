import { Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Home from './pages/Home.jsx';
import ApartamentoDetalhe from './pages/ApartamentoDetalhe.jsx';
import ApartamentoForm from './pages/ApartamentoForm.jsx';
import Alugueis from './pages/Alugueis.jsx';
import AluguelForm from './pages/AluguelForm.jsx';
import Despesas from './pages/Despesas.jsx';
import Clientes from './pages/Clientes.jsx';
import ClienteDetalhe from './pages/ClienteDetalhe.jsx';
import Dashboard from './pages/Dashboard.jsx';

const Item = ({ to, children, end }) => (
  <NavLink to={to} end={end} className={({ isActive }) => (isActive ? 'ativo' : '')}>
    {children}
  </NavLink>
);

export default function App() {
  const location = useLocation();
  return (
    <div className="layout">
      <nav className="sidebar">
        <div className="marca">Gestão de Aluguéis<small>uso interno · Ritter</small></div>
        <Item to="/" end>Apartamentos</Item>
        <Item to="/alugueis">Aluguéis</Item>
        <Item to="/despesas">Despesas</Item>
        <Item to="/clientes">Clientes</Item>
        <div className="secao">Análises</div>
        <Item to="/dashboard/praia">Dashboard Praia</Item>
        <Item to="/dashboard/restante">Dashboard Restante</Item>
        <Item to="/dashboard/geral">Visão Geral</Item>
      </nav>
      <main className="conteudo">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<Home />} />
            <Route path="/apartamentos/novo" element={<ApartamentoForm />} />
            <Route path="/apartamentos/:id" element={<ApartamentoDetalhe />} />
            <Route path="/apartamentos/:id/editar" element={<ApartamentoForm />} />
            <Route path="/alugueis" element={<Alugueis />} />
            <Route path="/alugueis/novo" element={<AluguelForm />} />
            <Route path="/despesas" element={<Despesas />} />
            <Route path="/clientes" element={<Clientes />} />
            <Route path="/clientes/:id" element={<ClienteDetalhe />} />
            <Route path="/dashboard/:escopo" element={<Dashboard />} />
          </Routes>
        </AnimatePresence>
      </main>
    </div>
  );
}
