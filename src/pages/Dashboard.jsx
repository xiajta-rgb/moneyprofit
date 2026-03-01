import React, { useState, useEffect } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Dashboard = () => {
  // 模拟数据 - 实际应用中可以从localStorage或API获取
  const [plans, setPlans] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState(null);

  // 加载本地存储的方案
  useEffect(() => {
    const savedPlans = localStorage.getItem('investmentPlans');
    if (savedPlans) {
      const parsedPlans = JSON.parse(savedPlans);
      setPlans(parsedPlans);
      if (parsedPlans.length > 0) {
        setSelectedPlan(parsedPlans[0]);
      }
    }
  }, []);

  // 生成统计数据
  const generateStats = () => {
    if (!selectedPlan) return null;

    const { property, finance, results } = selectedPlan;

    return {
      totalInvestment: property.totalInvestment,
      propertyReturn: results.property.annualReturn,
      financeReturn: results.finance.annualReturn,
      returnDifference: results.difference,
      paybackPeriodDiff: results.property.paybackPeriod - results.finance.paybackPeriod
    };
  };

  const stats = generateStats();

  // 生成图表数据
  const generateChartData = () => {
    if (!selectedPlan) return { barData: [], lineData: [], pieData: [] };

    const { property, finance, results } = selectedPlan;
    const years = [];
    for (let i = 1; i <= property.holdingYears; i++) {
      years.push(i);
    }

    const barData = years.map(year => {
      // 房产每年收益
      const propertyYearlyIncome = property.annualIncome * year;
      
      // 理财每年收益
      let financeYearlyIncome;
      if (finance.interestType === 'compound') {
        const totalAmount = finance.principal * Math.pow(1 + finance.annualRate / 100, year);
        financeYearlyIncome = totalAmount - finance.principal;
      } else {
        financeYearlyIncome = finance.principal * (finance.annualRate / 100) * year;
      }

      return {
        year,
        property: propertyYearlyIncome,
        finance: financeYearlyIncome
      };
    });

    const lineData = years.map(year => {
      // 模拟不同持有年限的年化收益率
      const propertyReturn = results.property.annualReturn * (1 + (year - 1) * 0.05);
      const financeReturn = results.finance.annualReturn;

      return {
        year,
        property: propertyReturn,
        finance: financeReturn
      };
    });

    const pieData = [
      { name: '总投资成本', value: property.totalInvestment },
      { name: '总收益', value: results.property.totalIncome },
      { name: '总贷款利息', value: property.hasLoan ? property.loanAmount * property.loanRate * property.loanYears / 100 : 0 }
    ];

    return { barData, lineData, pieData };
  };

  const { barData, lineData, pieData } = generateChartData();
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28'];

  return (
    <div>
      <div className="section">
        <h2>数据仪表盘</h2>
        <p>概览投资方案的关键指标和趋势分析</p>
      </div>

      {plans.length === 0 ? (
        <div className="section">
          <h3>暂无保存的方案</h3>
          <p>请先在投资计算器中创建并保存投资方案</p>
        </div>
      ) : (
        <>
          {/* 方案选择 */}
          <div className="section">
            <h3>选择方案</h3>
            <div className="input-group">
              <select 
                value={selectedPlan?.id || ''}
                onChange={(e) => {
                  const planId = parseInt(e.target.value);
                  const plan = plans.find(p => p.id === planId);
                  setSelectedPlan(plan);
                }}
              >
                {plans.map(plan => (
                  <option key={plan.id} value={plan.id}>{plan.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* 关键指标 */}
          {selectedPlan && (
            <div className="section">
              <h3>关键金融指标</h3>
              <div className="grid">
                <div className="stat-card">
                  <div className="stat-label">总投资成本</div>
                  <div className="stat-value">{stats?.totalInvestment.toFixed(2)} 元</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">房产投资年化收益率</div>
                  <div className={`stat-value ${stats?.propertyReturn > stats?.financeReturn ? 'highlight' : ''}`}>
                    {stats?.propertyReturn.toFixed(2)}%
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">理财工具年化收益率</div>
                  <div className={`stat-value ${stats?.financeReturn > stats?.propertyReturn ? 'highlight' : ''}`}>
                    {stats?.financeReturn.toFixed(2)}%
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">收益差值</div>
                  <div className={`stat-value ${stats?.returnDifference > 0 ? 'highlight' : ''}`}>
                    {stats?.returnDifference > 0 ? '+' : ''}{stats?.returnDifference.toFixed(2)} 元
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">房产投资回本周期</div>
                  <div className="stat-value">{selectedPlan.results.property.paybackPeriod.toFixed(2)} 年</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">理财工具回本周期</div>
                  <div className="stat-value">{selectedPlan.results.finance.paybackPeriod.toFixed(2)} 年</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">投资回报率</div>
                  <div className="stat-value">{(stats?.propertyReturn - stats?.financeReturn).toFixed(2)}%</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">风险溢价</div>
                  <div className="stat-value">{(stats?.propertyReturn - stats?.financeReturn).toFixed(2)}%</div>
                </div>
              </div>
            </div>
          )}

          {/* 图表分析 */}
          {selectedPlan && (
            <div className="section">
              <h3>投资趋势分析</h3>
              
              <h4>收益趋势对比</h4>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="year" label={{ value: '持有年限', position: 'insideBottom', offset: -5 }} />
                    <YAxis label={{ value: '总收益（元）', angle: -90, position: 'insideLeft' }} />
                    <Tooltip formatter={(value) => [`${value.toFixed(2)} 元`, '收益']} />
                    <Legend />
                    <Bar dataKey="property" name="房产投资" fill="#0088FE" />
                    <Bar dataKey="finance" name="理财工具" fill="#00C49F" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <h4>年化收益率趋势</h4>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={lineData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="year" label={{ value: '持有年限', position: 'insideBottom', offset: -5 }} />
                    <YAxis label={{ value: '年化收益率（%）', angle: -90, position: 'insideLeft' }} />
                    <Tooltip formatter={(value) => [`${value.toFixed(2)}%`, '收益率']} />
                    <Legend />
                    <Line type="monotone" dataKey="property" name="房产投资" stroke="#0088FE" activeDot={{ r: 8 }} />
                    <Line type="monotone" dataKey="finance" name="理财工具" stroke="#00C49F" />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <h4>投资构成分析</h4>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [`${value.toFixed(2)} 元`, '金额']} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <h4>敏感性分析</h4>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={[
                    { factor: '租金上涨10%', property: stats?.propertyReturn * 1.1 || 0, finance: stats?.financeReturn || 0 },
                    { factor: '租金上涨5%', property: stats?.propertyReturn * 1.05 || 0, finance: stats?.financeReturn || 0 },
                    { factor: '基准情景', property: stats?.propertyReturn || 0, finance: stats?.financeReturn || 0 },
                    { factor: '租金下跌5%', property: stats?.propertyReturn * 0.95 || 0, finance: stats?.financeReturn || 0 },
                    { factor: '租金下跌10%', property: stats?.propertyReturn * 0.9 || 0, finance: stats?.financeReturn || 0 },
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="factor" />
                    <YAxis label={{ value: '年化收益率（%）', angle: -90, position: 'insideLeft' }} />
                    <Tooltip formatter={(value) => [`${value.toFixed(2)}%`, '收益率']} />
                    <Legend />
                    <Line type="monotone" dataKey="property" name="房产投资" stroke="#0088FE" activeDot={{ r: 8 }} />
                    <Line type="monotone" dataKey="finance" name="理财工具" stroke="#00C49F" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Dashboard;