import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import DevSettingsPage from './02050-developer-settings-page';
import PromptsManagement from './PromptsManagement';

const DevSettingsIndex = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<DevSettingsPage />} />
        <Route path="/prompts" element={<PromptsManagement />} />
      </Routes>
    </Router>
  );
};

export default DevSettingsIndex;
