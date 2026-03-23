import logo from './logo.svg';
import './App.css';
import React from 'react';
import Navbar from './components/navbar/navbar.js';
import Dashboard from './components/dashboard/dashboard.js'

function App() {
  return (
    <div className="App">
      <Navbar/>
      <Dashboard/>
        
    </div>
  );
}

export default App;
