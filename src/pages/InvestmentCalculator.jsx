import React, { useState, useEffect } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import TooltipComponent from '../components/Tooltip';
import { calculatePropertyReturn, calculateFinanceReturn, generateChartData } from '../utils/calculations';

const InvestmentCalculator = () => {
  // 状态管理
  const [property, setProperty] = useState({
    totalInvestment: 1000000,
    hasLoan: false,
    loanAmount: 500000,
    loanRate: 4.2,
    loanYears: 30,
    propertyType: 'rental', // 'rental' 出租, 'self' 自住
    incomeType: 'annual', // 'monthly' 月租金, 'annual' 年租金
    annualIncome: 50000,
    holdingYears: 10,
    transferValue: 0
  });

  const [finance, setFinance] = useState({
    principal: 1000000,
    annualRate: 1.8,
    holdingYears: 10,
    interestType: 'compound'
  });

  const [results, setResults] = useState({
    property: {
      totalIncome: 0,
      annualReturn: 0,
      paybackPeriod: 0
    },
    finance: {
      totalIncome: 0,
      annualReturn: 0,
      paybackPeriod: 0
    },
    difference: 0
  });

  const [plans, setPlans] = useState([]);
  const [currentPlanName, setCurrentPlanName] = useState('');
  const [showPlansModal, setShowPlansModal] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });

  // 实时计算
  useEffect(() => {
    const propertyResult = calculatePropertyReturn(property);
    const financeResult = calculateFinanceReturn(finance);
    const difference = propertyResult.totalIncome - financeResult.totalIncome;

    setResults({
      property: propertyResult,
      finance: financeResult,
      difference
    });
  }, [property, finance]);

  // 同步持有年限 - 只从房产投资到理财工具，避免无限循环
  useEffect(() => {
    setFinance(prev => ({
      ...prev,
      holdingYears: property.holdingYears
    }));
  }, [property.holdingYears]);

  // 同步本金
  useEffect(() => {
    setFinance(prev => ({
      ...prev,
      principal: property.totalInvestment
    }));
  }, [property.totalInvestment]);

  // 显示toast提示
  const showToast = (message, type = 'success') => {
    setToast({ visible: true, message, type });
    setTimeout(() => {
      setToast({ visible: false, message: '', type: 'success' });
    }, 3000);
  };

  // 保存方案
  const savePlan = () => {
    if (!currentPlanName) {
      showToast('请输入方案名称', 'error');
      return;
    }

    const newPlan = {
      id: Date.now(),
      name: currentPlanName,
      property,
      finance,
      results
    };

    const updatedPlans = [...plans, newPlan];
    setPlans(updatedPlans);
    localStorage.setItem('investmentPlans', JSON.stringify(updatedPlans));
    setCurrentPlanName('');
    showToast('方案保存成功');
  };

  // 加载方案
  const loadPlan = (plan) => {
    setProperty(plan.property);
    setFinance(plan.finance);
    showToast('方案加载成功');
  };

  // 删除方案
  const deletePlan = (planId) => {
    const updatedPlans = plans.filter(plan => plan.id !== planId);
    setPlans(updatedPlans);
    localStorage.setItem('investmentPlans', JSON.stringify(updatedPlans));
    showToast('方案删除成功');
  };

  // 重置
  const resetForm = () => {
    setProperty({
      totalInvestment: 1000000,
      hasLoan: false,
      loanAmount: 500000,
      loanRate: 4.2,
      loanYears: 30,
      annualIncome: 50000,
      holdingYears: 10,
      transferValue: 0
    });

    setFinance({
      principal: 1000000,
      annualRate: 1.8,
      holdingYears: 10,
      interestType: 'compound'
    });
  };

  // 加载本地存储的方案
  useEffect(() => {
    const savedPlans = localStorage.getItem('investmentPlans');
    if (savedPlans) {
      setPlans(JSON.parse(savedPlans));
    }
  }, []);

  const { barData, lineData, pieData } = generateChartData(property, finance, results);
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28'];

  return (
    <div>
      {/* 方案管理 */}
      <div className="plan-create-section">
        <h3>创建方案</h3>
        <div className="plan-form">
          <div className="plan-name-input">
            <label>方案名称</label>
            <input 
              type="text" 
              value={currentPlanName} 
              onChange={(e) => setCurrentPlanName(e.target.value)}
              placeholder="输入方案名称"
            />
          </div>
          <div className="plan-buttons">
            <button className="primary" onClick={savePlan}>保存方案</button>
            <button className="secondary" onClick={() => setShowPlansModal(true)}>查看方案</button>
            <button className="secondary" onClick={resetForm}>重置</button>
          </div>
        </div>
      </div>

      {/* 投资参数输入 */}
      <div className="section">
        <h2>投资参数输入</h2>
        <div className="form-grid">
          {/* 房产投资 */}
          <div className="input-section">
            <h3>房产 / 门店投资</h3>
            <div className="form-group">
              <div className="form-item">
                <label className="form-label">
                  总投资成本（元）
                  <TooltipComponent text="包括购房/门店转让费、装修、税费等所有初始投资成本" />
                </label>
                <input 
                  type="number" 
                  className="form-input"
                  value={property.totalInvestment} 
                  onChange={(e) => setProperty({...property, totalInvestment: parseFloat(e.target.value) || 0})}
                  min="0"
                />
              </div>
              
              <div className="form-item checkbox-item">
                <label className="form-label"></label>
                <div className="checkbox-group">
                  <input 
                    type="checkbox" 
                    id="hasLoan" 
                    checked={property.hasLoan} 
                    onChange={(e) => setProperty({...property, hasLoan: e.target.checked})}
                  />
                  <label htmlFor="hasLoan">有贷款</label>
                </div>
              </div>

              <div className="form-item radio-item">
                <label className="form-label">房产类型</label>
                <div className="radio-group">
                  <label>
                    <input 
                      type="radio" 
                      value="rental" 
                      checked={property.propertyType === 'rental'}
                      onChange={(e) => setProperty({...property, propertyType: e.target.value})}
                    />
                    <span>出租</span>
                  </label>
                  <label>
                    <input 
                      type="radio" 
                      value="self" 
                      checked={property.propertyType === 'self'}
                      onChange={(e) => setProperty({...property, propertyType: e.target.value})}
                    />
                    <span>自住</span>
                  </label>
                </div>
              </div>

              {property.hasLoan && (
                <>
                  <div className="form-item">
                    <label className="form-label">贷款金额（元）</label>
                    <input 
                      type="number" 
                      className="form-input"
                      value={property.loanAmount} 
                      onChange={(e) => setProperty({...property, loanAmount: parseFloat(e.target.value) || 0})}
                      min="0"
                    />
                  </div>
                  <div className="form-item">
                    <label className="form-label">
                      贷款利率（%）
                      <TooltipComponent text="贷款的年化利率，如LPR或固定利率" />
                    </label>
                    <input 
                      type="number" 
                      className="form-input"
                      value={property.loanRate} 
                      onChange={(e) => setProperty({...property, loanRate: parseFloat(e.target.value) || 0})}
                      min="0"
                      max="20"
                      step="0.1"
                    />
                  </div>
                  <div className="form-item">
                    <label className="form-label">贷款年限</label>
                    <input 
                      type="number" 
                      className="form-input"
                      value={property.loanYears} 
                      onChange={(e) => setProperty({...property, loanYears: parseInt(e.target.value) || 0})}
                      min="1"
                      max="30"
                    />
                  </div>
                </>
              )}

              <div className="form-item">
                <label className="form-label">
                  {property.incomeType === 'annual' ? '年收益（元）' : '月收益（元）'}
                  <TooltipComponent text="租金/门店营收 - 运营成本/物业费/月供" />
                </label>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <input 
                    type="number" 
                    className="form-input"
                    value={property.incomeType === 'annual' ? property.annualIncome : property.annualIncome / 12}
                    onChange={(e) => {
                      const value = parseFloat(e.target.value) || 0;
                      setProperty({...property, annualIncome: property.incomeType === 'annual' ? value : value * 12});
                    }}
                    min="0"
                  />
                  <div className="radio-group" style={{ flex: 'none' }}>
                    <label>
                      <input 
                        type="radio" 
                        value="annual" 
                        checked={property.incomeType === 'annual'}
                        onChange={(e) => setProperty({...property, incomeType: e.target.value})}
                      />
                      <span>年</span>
                    </label>
                    <label>
                      <input 
                        type="radio" 
                        value="monthly" 
                        checked={property.incomeType === 'monthly'}
                        onChange={(e) => setProperty({...property, incomeType: e.target.value})}
                      />
                      <span>月</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="form-item slider-item">
                <label className="form-label">持有年限</label>
                <div className="slider-container">
                  <input 
                    type="range" 
                    className="form-slider"
                    min="1"
                    max="30"
                    value={property.holdingYears}
                    onChange={(e) => setProperty({...property, holdingYears: parseInt(e.target.value)})}
                  />
                  <div className="slider-value">{property.holdingYears} 年</div>
                </div>
              </div>

              <div className="form-item">
                <label className="form-label">
                  预期转让增值 / 贬值率（%）
                  <TooltipComponent text="房产/门店转让时的增值或贬值百分比" />
                </label>
                <input 
                  type="number" 
                  className="form-input"
                  value={property.transferValue} 
                  onChange={(e) => setProperty({...property, transferValue: parseFloat(e.target.value) || 0})}
                  step="0.1"
                />
              </div>
            </div>
          </div>

          {/* 理财工具 */}
          <div className="input-section">
            <h3>理财工具投资</h3>
            <div className="form-group">
              <div className="form-item">
                <label className="form-label">本金（元）</label>
                <input 
                  type="number" 
                  className="form-input"
                  value={finance.principal} 
                  onChange={(e) => setFinance({...finance, principal: parseFloat(e.target.value) || 0})}
                  min="0"
                />
              </div>
              <div className="form-item">
                <label className="form-label">
                  年化收益率（%）
                  <TooltipComponent text="理财工具的年化收益率，如余额宝当前收益率" />
                </label>
                <input 
                  type="number" 
                  className="form-input"
                  value={finance.annualRate} 
                  onChange={(e) => setFinance({...finance, annualRate: parseFloat(e.target.value) || 0})}
                  min="0"
                  max="20"
                  step="0.1"
                />
              </div>
              <div className="form-item slider-item">
                <label className="form-label">持有年限</label>
                <div className="slider-container">
                  <input 
                    type="range" 
                    className="form-slider"
                    min="1"
                    max="30"
                    value={finance.holdingYears}
                    onChange={(e) => setFinance({...finance, holdingYears: parseInt(e.target.value)})}
                  />
                  <div className="slider-value">{finance.holdingYears} 年</div>
                </div>
              </div>
              <div className="form-item radio-item">
                <label className="form-label">
                  计息方式
                  <TooltipComponent text="复利：利息计入本金继续产生利息；单利：利息不计入本金" />
                </label>
                <div className="radio-group">
                  <label>
                    <input 
                      type="radio" 
                      value="compound" 
                      checked={finance.interestType === 'compound'}
                      onChange={(e) => setFinance({...finance, interestType: e.target.value})}
                    />
                    <span>复利</span>
                  </label>
                  <label>
                    <input 
                      type="radio" 
                      value="simple" 
                      checked={finance.interestType === 'simple'}
                      onChange={(e) => setFinance({...finance, interestType: e.target.value})}
                    />
                    <span>单利</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 结果展示 */}
      <div className="section">
        <h2>结果对比</h2>
        <div className="form-grid">
          <div className="result-card">
            <h3>房产 / 门店投资</h3>
            <div className="result-content">
              <div className="result-item">
                <span className="result-label">总价值：</span>
                <span className="value">{results.property.totalIncome.toFixed(2)} 元</span>
              </div>
              <div className="result-item">
                <span className="result-label">年化收益率：</span>
                <span className="value">{results.property.annualReturn.toFixed(2)}%</span>
                <TooltipComponent text="年化收益率 = [(年收益 × 持有年限 + 转让增值 - 总投资成本 - 总贷款利息) ÷ 总投资成本 ÷ 持有年限] × 100%" />
              </div>
              <div className="result-item">
                <span className="result-label">回本周期：</span>
                <span className="value">{results.property.paybackPeriod.toFixed(2)} 年</span>
              </div>
            </div>
          </div>
          <div className="result-card">
            <h3>理财工具投资</h3>
            <div className="result-content">
              <div className="result-item">
                <span className="result-label">总价值：</span>
                <span className="value">{results.finance.totalIncome.toFixed(2)} 元</span>
                <TooltipComponent text={finance.interestType === 'compound' ? '复利：本息总额 = 本金 × (1 + 年化收益率)^持有年限' : '单利：本息总额 = 本金 + 本金 × 年化收益率 × 持有年限'} />
              </div>
              <div className="result-item">
                <span className="result-label">年化收益率：</span>
                <span className="value">{results.finance.annualReturn.toFixed(2)}%</span>
              </div>
              <div className="result-item">
                <span className="result-label">回本周期：</span>
                <span className="value">{results.finance.paybackPeriod.toFixed(2)} 年</span>
              </div>
            </div>
          </div>
        </div>

        <div className="result-card" style={{ marginTop: '24px' }}>
          <h3>价值对比</h3>
          <div className="result-content">
            <div className="result-item">
              <span className="result-label">房产投资比理财工具{results.difference > 0 ? '多' : '少'}：</span>
              <span className="value">{Math.abs(results.difference).toFixed(2)} 元</span>
            </div>
          </div>
        </div>

        {/* 可视化图表 */}
        <div style={{ marginTop: '30px' }}>
          <h3>收益趋势对比</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="year" label={{ value: '持有年限', position: 'insideBottom', offset: -5 }} />
                <YAxis label={{ value: '总收益（元）', angle: -90, position: 'insideLeft' }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="property" name="房产投资" fill="#0088FE" />
                <Bar dataKey="finance" name="理财工具" fill="#00C49F" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <h3>年化收益率趋势</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="year" label={{ value: '持有年限', position: 'insideBottom', offset: -5 }} />
                <YAxis label={{ value: '年化收益率（%）', angle: -90, position: 'insideLeft' }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="property" name="房产投资" stroke="#0088FE" activeDot={{ r: 8 }} />
                <Line type="monotone" dataKey="finance" name="理财工具" stroke="#00C49F" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <h3>房产投资成本构成</h3>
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
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 方案管理模态框 */}
        {showPlansModal && (
          <div className="modal-overlay" onClick={() => setShowPlansModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>已保存方案 (JSON 数据库)</h3>
                <button className="modal-close" onClick={() => setShowPlansModal(false)}>×</button>
              </div>
              <div className="modal-body">
                {plans.length === 0 ? (
                  <p>暂无保存的方案</p>
                ) : (
                  <div className="plans-table-container">
                    <table className="plans-horizontal-table">
                      <thead>
                        <tr>
                          <th>方案名称</th>
                          <th>总投资成本</th>
                          <th>有贷款</th>
                          <th>年收益</th>
                          <th>持有年限</th>
                          <th>房产年化收益</th>
                          <th>理财年化收益</th>
                          <th>收益差值</th>
                          <th>操作</th>
                        </tr>
                      </thead>
                      <tbody>
                        {plans.map(plan => (
                          <tr key={plan.id}>
                            <td>{plan.name}</td>
                            <td>{plan.property.totalInvestment.toFixed(2)} 元</td>
                            <td>{plan.property.hasLoan ? '是' : '否'}</td>
                            <td>{plan.property.annualIncome.toFixed(2)} 元</td>
                            <td>{plan.property.holdingYears} 年</td>
                            <td>{plan.results.property.annualReturn.toFixed(2)}%</td>
                            <td>{plan.results.finance.annualReturn.toFixed(2)}%</td>
                            <td>{plan.results.difference.toFixed(2)} 元</td>
                            <td>
                              <div className="table-actions">
                                <button className="primary small" onClick={() => {
                                  loadPlan(plan);
                                  setShowPlansModal(false);
                                }}>
                                  加载
                                </button>
                                <button className="danger small" onClick={() => {
                                  deletePlan(plan.id);
                                }}>
                                  删除
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Toast提示 */}
        {toast.visible && (
          <div className={`toast toast-${toast.type}`}>
            {toast.message}
          </div>
        )}
      </div>
    </div>
  );
};

export default InvestmentCalculator;