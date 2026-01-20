import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './screens/Dashboard';
import Directory from './screens/Directory';
import Profile from './screens/Profile';
import Evaluation from './screens/Evaluation';
import Performance from './screens/Performance';
import Reports from './screens/Reports';
import History from './screens/History';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/internees" element={<Directory />} />
          <Route path="/internees/:id" element={<Profile />} />
          <Route path="/evaluate" element={<Evaluation />} />
          <Route path="/performance" element={<Performance />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/history" element={<History />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
