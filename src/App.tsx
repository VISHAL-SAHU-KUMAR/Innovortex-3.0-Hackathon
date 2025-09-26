import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Web3Provider, useWeb3 } from './contexts/Web3Context';
import Layout from './components/Layout';
import Home from './pages/Home';
import Profile from './pages/Profile';
import Explore from './pages/Explore';
import Welcome from './pages/Welcome';

function AppRoutes() {
  const { isConnected } = useWeb3();

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          {isConnected ? (
            <>
              <Route index element={<Home />} />
              <Route path="profile" element={<Profile />} />
              <Route path="explore" element={<Explore />} />
              <Route path="welcome" element={<Navigate to="/" replace />} />
            </>
          ) : (
            <>
              <Route index element={<Welcome />} />
              <Route path="profile" element={<Navigate to="/" replace />} />
              <Route path="explore" element={<Navigate to="/" replace />} />
              <Route path="welcome" element={<Welcome />} />
            </>
          )}
        </Route>
      </Routes>
    </Router>
  );
}

function App() {
  return (
    <Web3Provider>
      <AppRoutes />
    </Web3Provider>
  );
}

export default App;