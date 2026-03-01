import React, { useState } from 'react';
import InvestmentCalculator from './pages/InvestmentCalculator';
import Dashboard from './pages/Dashboard';

function App() {
  const [currentPage, setCurrentPage] = useState('calculator');

  return (
    <div>
      {/* 导航栏 */}
      <nav className="navbar">
        <div className="navbar-container">
          <div className="navbar-brand">投资回报率对比工具</div>
          <ul className="nav-links">
            <li>
              <a 
                href="#" 
                className={currentPage === 'calculator' ? 'active' : ''}
                onClick={(e) => {
                  e.preventDefault();
                  setCurrentPage('calculator');
                }}
              >
                投资计算器
              </a>
            </li>
            <li>
              <a 
                href="#" 
                className={currentPage === 'dashboard' ? 'active' : ''}
                onClick={(e) => {
                  e.preventDefault();
                  setCurrentPage('dashboard');
                }}
              >
                数据仪表盘
              </a>
            </li>
          </ul>
        </div>
      </nav>

      <div className="container">
        {/* 页面内容 */}
        {currentPage === 'calculator' ? (
          <InvestmentCalculator />
        ) : (
          <Dashboard />
        )}
      </div>
    </div>
  );
}

export default App;