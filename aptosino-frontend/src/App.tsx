import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import LobbyPage from './pages/LobbyPage';
import DiceGamePage from './pages/DiceGamePage';
import RouletteGamePage from './pages/RouletteGamePage';
import BlackjackGamePage from './pages/BlackjackGamePage';
import MinesGamePage from './pages/MinesGamePage';

const App: React.FC = () => {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/lobby" element={<LobbyPage />} />
        <Route path="/game/dice" element={<DiceGamePage />} />
        <Route path="/game/roulette" element={<RouletteGamePage />} />
        <Route path="/game/blackjack" element={<BlackjackGamePage />} />
        <Route path="/game/mines" element={<MinesGamePage />} />
      </Routes>
    </Layout>
  );
};

export default App;
