import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const CURRENCIES = [
  { code: 'USD', name: 'US Dollar', symbol: '\$', flag: '????' },
  { code: 'EUR', name: 'Euro', symbol: '€', flag: '????' },
  { code: 'GBP', name: 'British Pound', symbol: '£', flag: '????' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A\$', flag: '????' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C\$', flag: '????' },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S\$', flag: '????' },
  { code: 'AED', name: 'UAE Dirham', symbol: '?.?', flag: '????' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥', flag: '????' },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'Fr', flag: '????' },
  { code: 'NZD', name: 'New Zealand Dollar', symbol: 'NZ\$', flag: '????' },
  { code: 'SEK', name: 'Swedish Krona', symbol: 'kr', flag: '????' },
  { code: 'NOK', name: 'Norwegian Krone', symbol: 'kr', flag: '????' },
  { code: 'DKK', name: 'Danish Krone', symbol: 'kr', flag: '????' },
  { code: 'HKD', name: 'Hong Kong Dollar', symbol: 'HK\$', flag: '????' },
  { code: 'MYR', name: 'Malaysian Ringgit', symbol: 'RM', flag: '????' },
  { code: 'THB', name: 'Thai Baht', symbol: '?', flag: '????' },
  { code: 'KRW', name: 'South Korean Won', symbol: '?', flag: '????' },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥', flag: '????' },
  { code: 'ZAR', name: 'South African Rand', symbol: 'R', flag: '????' },
  { code: 'BRL', name: 'Brazilian Real', symbol: 'R\$', flag: '????' },
];

const STATIC_RATES = {
  USD: 83.5, EUR: 90.2, GBP: 105.8, AUD: 54.3, CAD: 61.7,
  SGD: 61.9, AED: 22.7, JPY: 0.56, CHF: 94.1, NZD: 50.1,
  SEK: 7.9, NOK: 7.7, DKK: 12.1, HKD: 10.7, MYR: 17.8,
  THB: 2.3, KRW: 0.063, CNY: 11.5, ZAR: 4.5, BRL: 16.8,
};

const StatusBadge = ({ status }) => {
  const config = {
    pending:  { color: '#f6ad55', bg: 'rgba(246,173,85,0.15)',  icon: '?', label: 'Pending' },
    verified: { color: '#68d391', bg: 'rgba(104,211,145,0.15)', icon: '?',  label: 'Verified' },
    rejected: { color: '#fc8181', bg: 'rgba(252,129,129,0.15)', icon: '?',  label: 'Rejected' },
  }[status] || { color: '#a0aec0', bg: 'rgba(160,174,192,0.15)', icon: '?', label: 'Unknown' };
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '5px',
      padding: '3px 10px', borderRadius: '20px',
      background: config.bg, color: config.color,
      fontSize: '11px', fontWeight: 600, border: '1px solid ' + config.color + '40',
    }}>
      {config.icon} {config.label}
    </span>
  );
};

export default function ForeignAccounts() {
  const [accounts, setAccounts] = useState([]);
  const [incomes, setIncomes] = useState([]);
  const [rates, setRates] = useState(STATIC_RATES);
  const [ratesLoading, setRatesLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('accounts');
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [showIncomeModal, setShowIncomeModal] = useState(false);
  const [uploading, setUploading] = useState(null);
  const fileInputRef = useRef(null);
  const [uploadTarget, setUploadTarget] = useState(null);

  const [accountForm, setAccountForm] = useState({
    bankName: '', accountNumber: '', swiftCode: '', ibanNumber: '',
    currency: 'USD', country: '', notes: '',
  });

  const [incomeForm, setIncomeForm] = useState({
    foreignAccountId: '', source: '', amountForeign: '',
    date: new Date().toISOString().split('T')[0], notes: '',
  });

  const token = localStorage.getItem('token');
  const headers = { Authorization: 'Bearer ' + token };

  useEffect(() => {
    fetchAccounts();
    fetchIncome();
    fetchRates();
  }, []);

  const fetchAccounts = async () => {
    try {
      const res = await axios.get('/api/foreign-accounts', { headers });
      setAccounts(res.data);
    } catch {}
  };

  const fetchIncome = async () => {
    try {
      const res = await axios.get('/api/foreign-income', { headers });
      setIncomes(res.data);
    } catch {}
  };

  const fetchRates = async () => {
    setRatesLoading(true);
    try {
      const res = await axios.get('https://api.frankfurter.app/latest?from=INR&to=USD,EUR,GBP,AUD,CAD,SGD,AED,JPY,CHF,NZD,SEK,NOK,DKK,HKD,MYR,THB,KRW,CNY,ZAR,BRL');
      const inverted = {};
      Object.entries(res.data.rates).forEach(([code, val]) => { inverted[code] = 1 / val; });
      setRates(inverted);
    } catch {
      setRates(STATIC_RATES);
    }
    setRatesLoading(false);
  };

  const handleCreateAccount = async () => {
    try {
      await axios.post('/api/foreign-accounts', accountForm, { headers });
      setShowAccountModal(false);
      setAccountForm({ bankName: '', accountNumber: '', swiftCode: '', ibanNumber: '', currency: 'USD', country: '', notes: '' });
      fetchAccounts();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create account');
    }
  };

  const handleCreateIncome = async () => {
    const account = accounts.find(a => a._id === incomeForm.foreignAccountId);
    if (!account) return alert('Select an account');
    const rate = rates[account.currency] || STATIC_RATES[account.currency] || 1;
    try {
      await axios.post('/api/foreign-income', {
        ...incomeForm,
        currency: account.currency,
        exchangeRateUsed: rate,
        amountForeign: parseFloat(incomeForm.amountForeign),
      }, { headers });
      setShowIncomeModal(false);
      setIncomeForm({ foreignAccountId: '', source: '', amountForeign: '', date: new Date().toISOString().split('T')[0], notes: '' });
      fetchIncome();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to log income');
    }
  };

  const handleFileUpload = async (e, accountId) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      setUploading(accountId);
      try {
        await axios.put('/api/foreign-accounts/' + accountId + '/upload-verification', {
          documentData: ev.target.result,
          documentName: file.name,
        }, { headers });
        fetchAccounts();
      } catch {}
      setUploading(null);
    };
    reader.readAsDataURL(file);
  };

  const handleSimulateVerify = async (id, status) => {
    try {
      await axios.put('/api/foreign-accounts/' + id + '/verify', { status }, { headers });
      fetchAccounts();
    } catch {}
  };

  const handleDeleteAccount = async (id) => {
    if (!window.confirm('Delete this account?')) return;
    await axios.delete('/api/foreign-accounts/' + id, { headers });
    fetchAccounts();
  };

  const handleDeleteIncome = async (id) => {
    if (!window.confirm('Delete this income entry?')) return;
    await axios.delete('/api/foreign-income/' + id, { headers });
    fetchIncome();
  };

  const selectedAccountCurrency = accounts.find(a => a._id === incomeForm.foreignAccountId)?.currency;
  const previewRate = selectedAccountCurrency ? (rates[selectedAccountCurrency] || STATIC_RATES[selectedAccountCurrency] || 1) : null;
  const previewINR = previewRate && incomeForm.amountForeign ? (parseFloat(incomeForm.amountForeign) * previewRate).toFixed(2) : null;

  const s = {
    page: { minHeight: '100vh', background: 'linear-gradient(135deg, #0a0e1a 0%, #0d1117 50%, #0a0e1a 100%)', color: '#e2e8f0', fontFamily: "'Segoe UI', sans-serif", padding: '30px', position: 'relative' },
    header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px', position: 'relative', zIndex: 1 },
    title: { fontSize: '26px', fontWeight: 700, background: 'linear-gradient(90deg, #63b3ed, #90cdf4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' },
    subtitle: { color: '#718096', fontSize: '13px', marginTop: '4px' },
    tabBar: { display: 'flex', gap: '4px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '4px', marginBottom: '28px', position: 'relative', zIndex: 1 },
    tab: (active) => ({ padding: '9px 22px', borderRadius: '9px', cursor: 'pointer', fontSize: '13px', fontWeight: active ? 600 : 400, border: 'none', background: active ? 'rgba(99,179,237,0.2)' : 'transparent', color: active ? '#63b3ed' : '#718096', transition: 'all 0.2s' }),
    btn: (variant) => ({ padding: '10px 20px', borderRadius: '10px', cursor: 'pointer', fontSize: '13px', fontWeight: 600, border: 'none', background: variant === 'primary' ? 'linear-gradient(135deg, #63b3ed, #4299e1)' : 'rgba(255,255,255,0.06)', color: variant === 'primary' ? '#0a0e1a' : '#a0aec0', transition: 'all 0.2s' }),
    card: { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '22px', transition: 'all 0.25s' },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '18px', position: 'relative', zIndex: 1 },
    label: { color: '#a0aec0', fontSize: '12px', marginBottom: '6px', fontWeight: 500 },
    input: { width: '100%', padding: '10px 14px', borderRadius: '10px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#e2e8f0', fontSize: '14px', outline: 'none', boxSizing: 'border-box' },
    select: { width: '100%', padding: '10px 14px', borderRadius: '10px', background: 'rgba(30,40,60,0.9)', border: '1px solid rgba(255,255,255,0.1)', color: '#e2e8f0', fontSize: '14px', outline: 'none', boxSizing: 'border-box' },
    modal: { position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)' },
    modalBox: { background: '#0d1117', border: '1px solid rgba(99,179,237,0.3)', borderRadius: '20px', padding: '32px', width: '480px', maxWidth: '95vw', maxHeight: '90vh', overflowY: 'auto' },
  };

  return (
    <div style={s.page}>
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none', backgroundImage: 'linear-gradient(rgba(99,179,237,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(99,179,237,0.03) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

      <div style={s.header}>
        <div>
          <div style={s.title}>?? Foreign Accounts</div>
          <div style={s.subtitle}>Manage international banks, track foreign income and convert currencies</div>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          {activeTab === 'accounts' && <button style={s.btn('primary')} onClick={() => setShowAccountModal(true)}>+ Add Account</button>}
          {activeTab === 'income' && <button style={s.btn('primary')} onClick={() => setShowIncomeModal(true)} disabled={accounts.length === 0}>+ Log Income</button>}
        </div>
      </div>

      <div style={s.tabBar}>
        {[['accounts', '?? Accounts'], ['income', '?? Income'], ['rates', '?? Live Rates']].map(([key, label]) => (
          <button key={key} style={s.tab(activeTab === key)} onClick={() => setActiveTab(key)}>{label}</button>
        ))}
      </div>

      {activeTab === 'accounts' && (
        <div style={{ position: 'relative', zIndex: 1 }}>
          {accounts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px', color: '#4a5568' }}>
              <div style={{ fontSize: '48px', marginBottom: '12px' }}>??</div>
              <div style={{ fontSize: '16px' }}>No foreign accounts yet</div>
              <div style={{ fontSize: '13px', marginTop: '6px' }}>Add an international bank account to get started</div>
            </div>
          ) : (
            <div style={s.grid}>
              {accounts.map(acc => {
                const cur = CURRENCIES.find(c => c.code === acc.currency);
                return (
                  <div key={acc._id} style={{ ...s.card, borderColor: acc.verificationStatus === 'verified' ? 'rgba(104,211,145,0.2)' : 'rgba(255,255,255,0.08)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                          <span style={{ fontSize: '22px' }}>{cur?.flag}</span>
                          <span style={{ fontWeight: 700, fontSize: '15px', color: '#fff' }}>{acc.bankName}</span>
                        </div>
                        <div style={{ color: '#718096', fontSize: '12px' }}>{acc.country}</div>
                      </div>
                      <StatusBadge status={acc.verificationStatus} />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '16px' }}>
                      <div>
                        <div style={{ color: '#4a5568', fontSize: '10px', textTransform: 'uppercase' }}>Account No.</div>
                        <div style={{ color: '#a0aec0', fontSize: '13px', fontFamily: 'monospace' }}>{'•'.repeat(Math.max(0, acc.accountNumber.length - 4)) + acc.accountNumber.slice(-4)}</div>
                      </div>
                      <div>
                        <div style={{ color: '#4a5568', fontSize: '10px', textTransform: 'uppercase' }}>Currency</div>
                        <div style={{ color: '#63b3ed', fontSize: '13px', fontWeight: 600 }}>{acc.currency} — {cur?.symbol}</div>
                      </div>
                    </div>
                    {acc.verificationDocument ? (
                      <div style={{ background: 'rgba(104,211,145,0.08)', borderRadius: '8px', padding: '8px 12px', marginBottom: '12px', fontSize: '12px', color: '#68d391' }}>
                        ?? {acc.verificationDocumentName || 'Document uploaded'}
                      </div>
                    ) : (
                      <div style={{ background: 'rgba(246,173,85,0.08)', borderRadius: '8px', padding: '8px 12px', marginBottom: '12px', fontSize: '12px', color: '#f6ad55' }}>
                        ?? No verification document uploaded
                      </div>
                    )}
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <button style={{ ...s.btn('secondary'), fontSize: '12px', padding: '7px 14px' }} onClick={() => { setUploadTarget(acc._id); fileInputRef.current.click(); }}>
                        {uploading === acc._id ? '? Uploading...' : '?? Upload Doc'}
                      </button>
                      {acc.verificationDocument && acc.verificationStatus === 'pending' && (
                        <button style={{ ...s.btn('secondary'), fontSize: '12px', padding: '7px 14px', color: '#68d391' }} onClick={() => handleSimulateVerify(acc._id, 'verified')}>? Mark Verified</button>
                      )}
                      <button style={{ ...s.btn('secondary'), fontSize: '12px', padding: '7px 14px', color: '#fc8181' }} onClick={() => handleDeleteAccount(acc._id)}>??</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <input ref={fileInputRef} type="file" accept=".pdf,.jpg,.jpeg,.png" style={{ display: 'none' }} onChange={e => handleFileUpload(e, uploadTarget)} />
        </div>
      )}

      {activeTab === 'income' && (
        <div style={{ position: 'relative', zIndex: 1 }}>
          {incomes.length > 0 && (
            <div style={{ display: 'flex', gap: '16px', marginBottom: '24px', flexWrap: 'wrap' }}>
              {Object.entries(incomes.reduce((acc, i) => { acc[i.currency] = (acc[i.currency] || 0) + i.amountForeign; return acc; }, {})).map(([cur, total]) => {
                const c = CURRENCIES.find(x => x.code === cur);
                return (
                  <div key={cur} style={{ background: 'rgba(99,179,237,0.1)', border: '1px solid rgba(99,179,237,0.2)', borderRadius: '12px', padding: '14px 20px' }}>
                    <div style={{ color: '#718096', fontSize: '11px' }}>{c?.flag} Total {cur} received</div>
                    <div style={{ color: '#63b3ed', fontSize: '20px', fontWeight: 700 }}>{c?.symbol}{total.toLocaleString()}</div>
                    <div style={{ color: '#4a5568', fontSize: '11px' }}>˜ ?{(total * (rates[cur] || STATIC_RATES[cur] || 1)).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</div>
                  </div>
                );
              })}
            </div>
          )}
          {incomes.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px', color: '#4a5568' }}>
              <div style={{ fontSize: '48px', marginBottom: '12px' }}>??</div>
              <div style={{ fontSize: '16px' }}>No foreign income logged yet</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {incomes.map(inc => {
                const cur = CURRENCIES.find(c => c.code === inc.currency);
                return (
                  <div key={inc._id} style={{ ...s.card, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(99,179,237,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>{cur?.flag}</div>
                      <div>
                        <div style={{ fontWeight: 600, color: '#fff', fontSize: '14px' }}>{inc.source}</div>
                        <div style={{ color: '#718096', fontSize: '12px' }}>{inc.foreignAccountId?.bankName} · {new Date(inc.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ color: '#63b3ed', fontWeight: 700, fontSize: '16px' }}>{cur?.symbol}{inc.amountForeign.toLocaleString()} {inc.currency}</div>
                        <div style={{ color: '#68d391', fontSize: '12px' }}>?{inc.convertedAmountINR.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</div>
                        <div style={{ color: '#4a5568', fontSize: '10px' }}>@ ?{inc.exchangeRateUsed.toFixed(2)}/{inc.currency}</div>
                      </div>
                      <button style={{ ...s.btn('secondary'), padding: '7px 12px', color: '#fc8181' }} onClick={() => handleDeleteIncome(inc._id)}>??</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'rates' && (
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <div style={{ color: '#718096', fontSize: '13px' }}>{ratesLoading ? '? Fetching live rates...' : '? Live rates via Frankfurter API'}</div>
            <button style={s.btn('secondary')} onClick={fetchRates}>? Refresh</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '12px' }}>
            {CURRENCIES.map(cur => (
              <div key={cur.code} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(99,179,237,0.15)', borderRadius: '12px', padding: '14px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '20px' }}>{cur.flag}</span>
                  <span style={{ color: '#e2e8f0', fontWeight: 600, fontSize: '14px' }}>{cur.code}</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ color: '#63b3ed', fontWeight: 700, fontSize: '15px' }}>?{rates[cur.code]?.toFixed(2)}</div>
                  <div style={{ color: '#718096', fontSize: '10px' }}>per 1 {cur.code}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showAccountModal && (
        <div style={s.modal} onClick={e => e.target === e.currentTarget && setShowAccountModal(false)}>
          <div style={s.modalBox}>
            <div style={{ fontSize: '18px', fontWeight: 700, color: '#fff', marginBottom: '24px' }}>?? Add Foreign Account</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {[['bankName','Bank Name','e.g. Chase, Barclays'],['accountNumber','Account Number','Full account number'],['swiftCode','SWIFT / BIC Code (optional)','e.g. CHASUS33'],['ibanNumber','IBAN Number (optional)','e.g. GB29NWBK60161331926819'],['country','Country','e.g. United States']].map(([key, label, placeholder]) => (
                <div key={key}>
                  <div style={s.label}>{label}</div>
                  <input style={s.input} placeholder={placeholder} value={accountForm[key]} onChange={e => setAccountForm(p => ({ ...p, [key]: e.target.value }))} />
                </div>
              ))}
              <div>
                <div style={s.label}>Currency</div>
                <select style={s.select} value={accountForm.currency} onChange={e => setAccountForm(p => ({ ...p, currency: e.target.value }))}>
                  {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.flag} {c.code} — {c.name}</option>)}
                </select>
              </div>
              <div>
                <div style={s.label}>Notes (optional)</div>
                <input style={s.input} placeholder="e.g. Used for Upwork payments" value={accountForm.notes} onChange={e => setAccountForm(p => ({ ...p, notes: e.target.value }))} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '24px', justifyContent: 'flex-end' }}>
              <button style={s.btn('secondary')} onClick={() => setShowAccountModal(false)}>Cancel</button>
              <button style={s.btn('primary')} onClick={handleCreateAccount}>Add Account</button>
            </div>
          </div>
        </div>
      )}

      {showIncomeModal && (
        <div style={s.modal} onClick={e => e.target === e.currentTarget && setShowIncomeModal(false)}>
          <div style={s.modalBox}>
            <div style={{ fontSize: '18px', fontWeight: 700, color: '#fff', marginBottom: '24px' }}>?? Log Foreign Income</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <div style={s.label}>Foreign Account</div>
                <select style={s.select} value={incomeForm.foreignAccountId} onChange={e => setIncomeForm(p => ({ ...p, foreignAccountId: e.target.value }))}>
                  <option value="">Select an account</option>
                  {accounts.map(a => { const c = CURRENCIES.find(x => x.code === a.currency); return <option key={a._id} value={a._id}>{c?.flag} {a.bankName} ({a.currency})</option>; })}
                </select>
              </div>
              <div>
                <div style={s.label}>Source / Description</div>
                <input style={s.input} placeholder="e.g. Upwork - March payment" value={incomeForm.source} onChange={e => setIncomeForm(p => ({ ...p, source: e.target.value }))} />
              </div>
              <div>
                <div style={s.label}>Amount ({selectedAccountCurrency || 'select account first'})</div>
                <input style={s.input} type="number" placeholder="e.g. 500" value={incomeForm.amountForeign} onChange={e => setIncomeForm(p => ({ ...p, amountForeign: e.target.value }))} />
              </div>
              {previewINR && (
                <div style={{ background: 'rgba(104,211,145,0.1)', border: '1px solid rgba(104,211,145,0.25)', borderRadius: '10px', padding: '12px 16px' }}>
                  <div style={{ color: '#68d391', fontSize: '13px', fontWeight: 600 }}>˜ ?{parseFloat(previewINR).toLocaleString('en-IN', { maximumFractionDigits: 2 })}</div>
                  <div style={{ color: '#4a5568', fontSize: '11px' }}>@ ?{previewRate?.toFixed(2)} per {selectedAccountCurrency}</div>
                </div>
              )}
              <div>
                <div style={s.label}>Date</div>
                <input style={s.input} type="date" value={incomeForm.date} onChange={e => setIncomeForm(p => ({ ...p, date: e.target.value }))} />
              </div>
              <div>
                <div style={s.label}>Notes (optional)</div>
                <input style={s.input} placeholder="e.g. Q1 freelance project" value={incomeForm.notes} onChange={e => setIncomeForm(p => ({ ...p, notes: e.target.value }))} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '24px', justifyContent: 'flex-end' }}>
              <button style={s.btn('secondary')} onClick={() => setShowIncomeModal(false)}>Cancel</button>
              <button style={s.btn('primary')} onClick={handleCreateIncome}>Log Income</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
