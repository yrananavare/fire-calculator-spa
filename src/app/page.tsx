"use client";

import { useState, useMemo } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from "recharts";
import { Calculator, TrendingUp, DollarSign, Target } from "lucide-react";

export default function Home() {
  const [currentAge, setCurrentAge] = useState<number>(30);
  const [retirementAge, setRetirementAge] = useState<number>(55);
  const [currentSavings, setCurrentSavings] = useState<number>(100000);
  const [annualContribution, setAnnualContribution] = useState<number>(24000);
  const [expectedReturn, setExpectedReturn] = useState<number>(8);
  const [postRetirementReturn, setPostRetirementReturn] = useState<number>(5);
  const [strategy, setStrategy] = useState<"simple" | "bucketing">("simple");
  const [bucket1Years, setBucket1Years] = useState<number>(2);
  const [bucket1Return, setBucket1Return] = useState<number>(3);
  const [bucket2Years, setBucket2Years] = useState<number>(5);
  const [bucket2Return, setBucket2Return] = useState<number>(5);
  const [bucket3Return, setBucket3Return] = useState<number>(8);
  const [inflationRate, setInflationRate] = useState<number>(3);
  const [withdrawalRate, setWithdrawalRate] = useState<number>(4);
  const [annualExpenses, setAnnualExpenses] = useState<number>(60000);

  const preRetirementRealReturn = (expectedReturn - inflationRate) / 100;
  const postRetirementRealReturn = (postRetirementReturn - inflationRate) / 100;
  const fireNumber = annualExpenses / (withdrawalRate / 100);

  const chartData = useMemo(() => {
    let data = [];
    let balance = currentSavings;
    let age = currentAge;
    
    // Project for 40 years or until age 100
    for (let i = 0; i <= 50; i++) {
      if (age > 100) break;
      
      data.push({
        age,
        balance: Math.round(balance),
        target: fireNumber
      });
      
      // If we haven't retired yet, we add contributions
      if (age < retirementAge) {
        balance = (balance + annualContribution) * (1 + preRetirementRealReturn);
      } else {
        if (strategy === "simple") {
          balance = (balance - annualExpenses) * (1 + postRetirementRealReturn);
        } else {
          if (balance <= 0) {
            const r3 = (bucket3Return - inflationRate) / 100;
            balance = (balance - annualExpenses) * (1 + r3);
          } else {
            const b1Target = annualExpenses * bucket1Years;
            const b2Target = annualExpenses * bucket2Years;
            
            let b1 = Math.min(balance, b1Target);
            let b2 = Math.min(Math.max(balance - b1Target, 0), b2Target);
            let b3 = Math.max(balance - b1Target - b2Target, 0);

            let expensesLeft = annualExpenses;
            const w1 = Math.min(b1, expensesLeft);
            b1 -= w1; expensesLeft -= w1;
            const w2 = Math.min(b2, expensesLeft);
            b2 -= w2; expensesLeft -= w2;
            const w3 = Math.min(b3, expensesLeft);
            b3 -= w3; expensesLeft -= w3;
            
            if (expensesLeft > 0) b3 -= expensesLeft;

            const r1 = (bucket1Return - inflationRate) / 100;
            const r2 = (bucket2Return - inflationRate) / 100;
            const r3 = (bucket3Return - inflationRate) / 100;
            
            balance = b1 * (1 + r1) + b2 * (1 + r2) + b3 * (1 + r3);
          }
        }
      }
      age++;
    }
    return data;
  }, [currentAge, retirementAge, currentSavings, annualContribution, preRetirementRealReturn, postRetirementRealReturn, annualExpenses, fireNumber, strategy, bucket1Years, bucket1Return, bucket2Years, bucket2Return, bucket3Return, inflationRate]);

  const balanceAtRetirement = chartData.find(d => d.age === retirementAge)?.balance || 0;
  const isFireAchievable = balanceAtRetirement >= fireNumber;

  const initialBlendedReturn = useMemo(() => {
    if (strategy === "simple") return postRetirementRealReturn;
    
    const b1Target = annualExpenses * bucket1Years;
    const b2Target = annualExpenses * bucket2Years;
    const total = Math.max(balanceAtRetirement, 1);
    
    let b1 = Math.min(balanceAtRetirement, b1Target);
    let b2 = Math.min(Math.max(balanceAtRetirement - b1Target, 0), b2Target);
    let b3 = Math.max(balanceAtRetirement - b1Target - b2Target, 0);
    
    const r1 = (bucket1Return - inflationRate) / 100;
    const r2 = (bucket2Return - inflationRate) / 100;
    const r3 = (bucket3Return - inflationRate) / 100;
    
    return ((b1 * r1) + (b2 * r2) + (b3 * r3)) / total;
  }, [strategy, balanceAtRetirement, annualExpenses, bucket1Years, bucket2Years, bucket1Return, bucket2Return, bucket3Return, inflationRate, postRetirementRealReturn]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <main className="container">
      <div className="grid">
        {/* Left Column: Inputs */}
        <div className="card glass-panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '25px' }}>
            <Calculator size={28} color="var(--accent-primary)" />
            <h2>FIRE Parameters</h2>
          </div>
          
          <div className="input-group">
            <label>Current Age</label>
            <input type="number" value={currentAge} onChange={e => setCurrentAge(Number(e.target.value))} />
          </div>
          
          <div className="input-group">
            <label>Target Retirement Age</label>
            <input type="number" value={retirementAge} onChange={e => setRetirementAge(Number(e.target.value))} />
          </div>

          <div className="input-group">
            <label>Current Savings ($)</label>
            <input type="number" value={currentSavings} onChange={e => setCurrentSavings(Number(e.target.value))} />
          </div>

          <div className="input-group">
            <label>Annual Contribution ($)</label>
            <input type="number" value={annualContribution} onChange={e => setAnnualContribution(Number(e.target.value))} />
          </div>

          <div className="input-group">
            <label>Target Annual Expenses ($)</label>
            <input type="number" value={annualExpenses} onChange={e => setAnnualExpenses(Number(e.target.value))} />
          </div>

          <div className="input-group">
            <label>Pre-Retirement Return (%)</label>
            <input type="number" value={expectedReturn} onChange={e => setExpectedReturn(Number(e.target.value))} />
          </div>

          <div className="input-group">
            <label>Post-Retirement Strategy</label>
            <select 
              value={strategy} 
              onChange={e => setStrategy(e.target.value as "simple" | "bucketing")}
              style={{ width: '100%', padding: '8px', borderRadius: '6px', backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--glass-border)', outline: 'none' }}
            >
              <option value="simple">Simple Fixed Return</option>
              <option value="bucketing">Bucketing Strategy</option>
            </select>
          </div>

          {strategy === "simple" ? (
            <div className="input-group">
              <label>Post-Retirement Return (%)</label>
              <input type="number" value={postRetirementReturn} onChange={e => setPostRetirementReturn(Number(e.target.value))} />
            </div>
          ) : (
            <div style={{ backgroundColor: 'rgba(0,0,0,0.1)', padding: '15px', borderRadius: '8px', marginBottom: '15px', border: '1px solid var(--glass-border)' }}>
              <h4 style={{ marginBottom: '15px', fontSize: '14px', color: 'var(--accent-primary)', marginTop: 0 }}>Bucketing Parameters</h4>
              <div className="input-group" style={{ marginBottom: '10px' }}>
                <label>Cash Bucket (Years / Return %)</label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <input type="number" value={bucket1Years} onChange={e => setBucket1Years(Number(e.target.value))} style={{ flex: 1 }} title="Years of expenses" />
                  <input type="number" value={bucket1Return} onChange={e => setBucket1Return(Number(e.target.value))} style={{ flex: 1 }} title="Expected Return (%)" />
                </div>
              </div>
              <div className="input-group" style={{ marginBottom: '10px' }}>
                <label>Bonds Bucket (Years / Return %)</label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <input type="number" value={bucket2Years} onChange={e => setBucket2Years(Number(e.target.value))} style={{ flex: 1 }} title="Years of expenses" />
                  <input type="number" value={bucket2Return} onChange={e => setBucket2Return(Number(e.target.value))} style={{ flex: 1 }} title="Expected Return (%)" />
                </div>
              </div>
              <div className="input-group" style={{ marginBottom: 0 }}>
                <label>Equities Return (%)</label>
                <input type="number" value={bucket3Return} onChange={e => setBucket3Return(Number(e.target.value))} />
              </div>
            </div>
          )}
          
          <div className="input-group">
            <label>Inflation Rate (%)</label>
            <input type="number" value={inflationRate} onChange={e => setInflationRate(Number(e.target.value))} />
          </div>

          <div className="input-group">
            <label>Safe Withdrawal Rate (%)</label>
            <input type="number" value={withdrawalRate} onChange={e => setWithdrawalRate(Number(e.target.value))} />
          </div>
        </div>

        {/* Right Column: Charts and Results */}
        <div className="glass-panel card">
          <div className="stats-grid">
            <div className="stat-box">
              <div style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <Target size={18} /> FIRE Number
              </div>
              <div className="stat-value">{formatCurrency(fireNumber)}</div>
            </div>
            <div className="stat-box">
              <div style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <DollarSign size={18} /> Est. at Retirement
              </div>
              <div className="stat-value" style={{ color: isFireAchievable ? 'var(--success)' : 'var(--danger)' }}>
                {formatCurrency(balanceAtRetirement)}
              </div>
            </div>
            <div className="stat-box">
              <div style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <TrendingUp size={18} /> Real Return (Pre / Post)
              </div>
              <div className="stat-value">
                {preRetirementRealReturn * 100}% / {(initialBlendedReturn * 100).toFixed(1)}%
              </div>
            </div>
          </div>

          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <defs>
                  <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="age" stroke="var(--text-secondary)" />
                <YAxis 
                  stroke="var(--text-secondary)" 
                  tickFormatter={(value) => `$${(value / 1000000).toFixed(1)}M`}
                />
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--glass-border)', borderRadius: '12px' }}
                  itemStyle={{ color: 'var(--text-primary)' }}
                  formatter={(value: any) => typeof value === 'number' ? formatCurrency(value) : value}
                  labelFormatter={(label) => `Age: ${label}`}
                />
                <ReferenceLine y={fireNumber} label={{ position: 'top', value: 'FIRE Goal', fill: 'var(--accent-secondary)' }} stroke="var(--accent-secondary)" strokeDasharray="3 3" />
                <ReferenceLine x={retirementAge} stroke="var(--danger)" strokeDasharray="3 3" label={{ position: 'insideTopLeft', value: 'Retirement', fill: 'var(--danger)' }} />
                <Area type="monotone" dataKey="balance" stroke="var(--accent-primary)" fillOpacity={1} fill="url(#colorBalance)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          
          <div style={{ marginTop: '30px', textAlign: 'center' }}>
            {isFireAchievable ? (
              <h3 style={{ color: 'var(--success)' }}>🎉 You are on track to reach FIRE by age {retirementAge}!</h3>
            ) : (
              <h3 style={{ color: 'var(--danger)' }}>⚠️ You may fall short. Consider increasing contributions or delaying retirement.</h3>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
