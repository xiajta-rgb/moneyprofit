// 计算总贷款利息
export const calculateLoanInterest = (principal, rate, years) => {
  const monthlyRate = rate / 100 / 12;
  const totalPayments = years * 12;
  const monthlyPayment = principal * monthlyRate * Math.pow(1 + monthlyRate, totalPayments) / (Math.pow(1 + monthlyRate, totalPayments) - 1);
  return monthlyPayment * totalPayments - principal;
};

// 计算房产投资收益
export const calculatePropertyReturn = (property) => {
  const { totalInvestment, hasLoan, loanAmount, loanRate, loanYears, propertyType, annualIncome, holdingYears, transferValue } = property;
  
  let totalLoanInterest = 0;
  if (hasLoan) {
    totalLoanInterest = calculateLoanInterest(loanAmount, loanRate, loanYears);
  }

  // 计算房产最终价值（初始投资 + 增值）
  const propertyValue = totalInvestment + (transferValue * totalInvestment / 100);
  
  // 计算累计租金收益（如果是出租）
  const totalRentalIncome = propertyType === 'rental' ? annualIncome * holdingYears : 0;
  
  // 计算总价值：房产价值 + 租金收益
  const totalValue = propertyValue + totalRentalIncome;
  
  // 计算净收益：总价值 - 总投资 - 贷款利息
  const netIncome = totalValue - totalInvestment - totalLoanInterest;
  
  // 计算回本周期（仅适用于出租房产）
  const paybackPeriod = propertyType === 'rental' ? totalInvestment / annualIncome : 0;
  
  // 计算年化收益率
  const annualReturn = (netIncome / totalInvestment / holdingYears) * 100;

  return {
    totalIncome: totalValue, // 返回总价值
    annualReturn,
    paybackPeriod
  };
};

// 计算理财收益
export const calculateFinanceReturn = (finance) => {
  const { principal, annualRate, holdingYears, interestType } = finance;
  let totalValue;
  let annualReturn;

  if (interestType === 'compound') {
    // 复利计算：本金 + 利息
    totalValue = principal * Math.pow(1 + annualRate / 100, holdingYears);
    // 复利年化收益率：几何平均收益率
    annualReturn = (Math.pow((totalValue / principal), 1 / holdingYears) - 1) * 100;
  } else {
    // 单利计算：本金 + 利息
    totalValue = principal + principal * (annualRate / 100) * holdingYears;
    // 单利年化收益率就是给定的年利率
    annualReturn = annualRate;
  }

  const paybackPeriod = principal / (principal * (annualRate / 100));

  return {
    totalIncome: totalValue, // 现在返回总价值而不是净收益
    annualReturn,
    paybackPeriod
  };
};

// 生成图表数据
export const generateChartData = (property, finance, results) => {
  const years = [];
  for (let i = 1; i <= property.holdingYears; i++) {
    years.push(i);
  }

  const barData = years.map(year => {
    // 房产每年收益
    let propertyYearlyIncome;
    if (property.propertyType === 'rental') {
      // 出租房产：租金收益
      propertyYearlyIncome = property.annualIncome * year;
    } else {
      // 自住房产：没有租金收益
      propertyYearlyIncome = 0;
    }
    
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
    // 计算不同持有年限的年化收益率
    const propertyResult = calculatePropertyReturn({
      ...property,
      holdingYears: year
    });
    const financeResult = calculateFinanceReturn({
      ...finance,
      holdingYears: year
    });

    return {
      year,
      property: propertyResult.annualReturn,
      finance: financeResult.annualReturn
    };
  });

  const pieData = [
    { name: '总投资成本', value: property.totalInvestment },
    { name: '总贷款利息', value: property.hasLoan ? calculateLoanInterest(property.loanAmount, property.loanRate, property.loanYears) : 0 },
    { name: '总收益', value: results.property.totalIncome }
  ];

  return { barData, lineData, pieData };
};
