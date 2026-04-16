import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import toast from "react-hot-toast";

const CATEGORIES = ["Food","Transport","Shopping","Entertainment","Health","Utilities","Rent","Education","Subscriptions","Other"];

const Expenses = () => {
  const navigate = useNavigate();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState({ category:"", type:"" });
  const [form, setForm] = useState({ title:"", amount:"", category:"Food", type:"debit", merchant:"", notes:"" });
  const canvasRef = useRef(null);
  const rupee = "\u20B9";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animId;
    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
    resize();
    window.addEventListener("resize", resize);
    const particles = Array.from({length:80}, () => ({
      x: Math.random()*2000, y: Math.random()*1000,
      vx: (Math.random()-0.5)*0.4, vy: (Math.random()-0.5)*0.4,
      r: Math.random()*2+0.5, opacity: Math.random()*0.7+0.3,
      color: Math.random()>0.5?"0,150,255":"0,220,255",
      pulse: Math.random()*Math.PI*2,
    }));
    const orbs = [
      {x:0.15,y:0.2,r:250,color:"0,100,255",op:0.08},
      {x:0.8,y:0.7,r:300,color:"0,180,255",op:0.07},
      {x:0.5,y:0.4,r:200,color:"0,120,220",op:0.05},
    ];
    let t=0;
    const draw = () => {
      animId = requestAnimationFrame(draw);
      t += 0.006;
      const W=canvas.width, H=canvas.height;
      ctx.fillStyle="#080c14"; ctx.fillRect(0,0,W,H);
      orbs.forEach((o,i) => {
        const x=o.x*W+Math.sin(t+i)*40, y=o.y*H+Math.cos(t*0.7+i)*30;
        const g=ctx.createRadialGradient(x,y,0,x,y,o.r);
        g.addColorStop(0,`rgba(${o.color},${o.op})`); g.addColorStop(1,"transparent");
        ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
      });
      ctx.strokeStyle="rgba(0,100,255,0.04)"; ctx.lineWidth=1;
      for(let i=0;i<W;i+=80){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,H);ctx.stroke();}
      for(let i=0;i<H;i+=80){ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(W,i);ctx.stroke();}
      particles.forEach(p => {
        p.x+=p.vx; p.y+=p.vy; p.pulse+=0.05;
        if(p.x<0)p.x=W; if(p.x>W)p.x=0;
        if(p.y<0)p.y=H; if(p.y>H)p.y=0;
        const glow=p.opacity*(0.8+Math.sin(p.pulse)*0.2);
        ctx.beginPath(); ctx.arc(p.x,p.y,p.r*2.5,0,Math.PI*2);
        ctx.fillStyle=`rgba(${p.color},${glow*0.15})`; ctx.fill();
        ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
        ctx.fillStyle=`rgba(${p.color},${glow})`; ctx.fill();
      });
    };
    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", resize); };
  }, []);

  const fetchExpenses = () => {
    const params = new URLSearchParams();
    if (filter.category) params.append("category", filter.category);
    if (filter.type) params.append("type", filter.type);
    api.get(`/expenses?${params}`)
      .then(res => setExpenses(res.data.expenses))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchExpenses(); }, [filter]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/expenses", form);
      toast.success("Expense added!");
      setShowForm(false);
      setForm({ title:"", amount:"", category:"Food", type:"debit", merchant:"", notes:"" });
      fetchExpenses();
    } catch (err) { toast.error("Failed to add expense"); }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/expenses/${id}`);
      toast.success("Deleted!");
      fetchExpenses();
    } catch (err) { toast.error("Failed to delete"); }
  };

  const categoryColor = (cat) => {
    const colors = {Food:"#0077ff",Transport:"#00aaee",Shopping:"#00bb88",Entertainment:"#50aaff",Health:"#00ddff",Utilities:"#0055ff",Rent:"#00c6ff",Education:"#00eebb",Subscriptions:"#33ddff",Other:"#aac8e8"};
    return colors[cat] || "#50aaff";
  };

  const totalDebit = expenses.filter(e => e.type==="debit").reduce((sum,e) => sum+e.amount, 0);
  const totalCredit = expenses.filter(e => e.type==="credit").reduce((sum,e) => sum+e.amount, 0);

  return (
    <div style={s.shell}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600&family=Syne:wght@600;700&display=swap');
        .ni:hover{background:rgba(255,255,255,0.06)!important;color:rgba(255,255,255,0.8)!important}
        .row:hover{background:rgba(255,255,255,0.03)!important}
        .del:hover{color:#ff4444!important}
      `}</style>

      <canvas ref={canvasRef} style={{position:"fixed",top:0,left:0,width:"100%",height:"100%",zIndex:0,pointerEvents:"none"}}/>

      <div style={s.sidebar}>
        <div style={s.logo}>FinTrack</div>
        <nav style={s.nav}>
          <div style={s.ni} className="ni" onClick={() => navigate("/")}>Dashboard</div>
          <div style={{...s.ni,...s.active}}>Expenses</div>
          <div style={s.ni} className="ni" onClick={() => navigate("/budgets")}>Budgets</div>
          <div style={s.ni} className="ni" onClick={() => navigate("/projects")}>Projects</div>
        </nav>
        <div style={s.ni} className="ni" onClick={() => { localStorage.removeItem("token"); localStorage.removeItem("user"); navigate("/login"); }}>Logout</div>
      </div>

      <div style={s.main}>
        <div style={s.topBar}>
          <div>
            <h1 style={s.heading}>Expenses</h1>
            <p style={s.sub}>Track and manage your spending</p>
          </div>
          <button style={s.addBtn} onClick={() => setShowForm(!showForm)}>+ Add expense</button>
        </div>

        <div style={s.summaryCards}>
          <div style={s.summaryCard}>
            <div style={s.summaryLabel}>Total debits</div>
            <div style={{...s.summaryValue, color:"#ff6b6b"}}>- {rupee}{totalDebit.toLocaleString()}</div>
          </div>
          <div style={s.summaryCard}>
            <div style={s.summaryLabel}>Total credits</div>
            <div style={{...s.summaryValue, color:"#00bb88"}}>+ {rupee}{totalCredit.toLocaleString()}</div>
          </div>
          <div style={s.summaryCard}>
            <div style={s.summaryLabel}>Net balance</div>
            <div style={{...s.summaryValue, color:totalCredit-totalDebit>=0?"#00bb88":"#ff6b6b"}}>
              {totalCredit-totalDebit>=0?"+":"-"} {rupee}{Math.abs(totalCredit-totalDebit).toLocaleString()}
            </div>
          </div>
          <div style={s.summaryCard}>
            <div style={s.summaryLabel}>Transactions</div>
            <div style={{...s.summaryValue, color:"#0077ff"}}>{expenses.length}</div>
          </div>
        </div>

        {showForm && (
          <div style={s.formBox}>
            <h3 style={s.formTitle}>New expense</h3>
            <form onSubmit={handleSubmit} style={s.form}>
              <input style={s.input} placeholder="Title" value={form.title} onChange={e => setForm({...form, title:e.target.value})} required />
              <input style={s.input} placeholder="Amount" type="number" value={form.amount} onChange={e => setForm({...form, amount:e.target.value})} required />
              <select style={s.input} value={form.category} onChange={e => setForm({...form, category:e.target.value})}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
              <select style={s.input} value={form.type} onChange={e => setForm({...form, type:e.target.value})}>
                <option value="debit">Debit</option>
                <option value="credit">Credit</option>
              </select>
              <input style={s.input} placeholder="Merchant (optional)" value={form.merchant} onChange={e => setForm({...form, merchant:e.target.value})} />
              <button style={s.addBtn} type="submit">Save</button>
            </form>
          </div>
        )}

        <div style={s.filters}>
          <select style={s.filterInput} value={filter.category} onChange={e => setFilter({...filter, category:e.target.value})}>
            <option value="">All categories</option>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          <select style={s.filterInput} value={filter.type} onChange={e => setFilter({...filter, type:e.target.value})}>
            <option value="">All types</option>
            <option value="debit">Debit only</option>
            <option value="credit">Credit only</option>
          </select>
        </div>

        {loading ? <p style={{color:"rgba(255,255,255,0.3)"}}>Loading...</p> : (
          <div style={s.table}>
            <div style={s.tableHeader}>
              <span>Title</span><span>Category</span><span>Merchant</span><span>Type</span><span>Amount</span><span>Action</span>
            </div>
            {expenses.map(e => (
              <div key={e._id} className="row" style={s.tableRow}>
                <span style={{color:"rgba(255,255,255,0.85)",fontWeight:"500"}}>{e.title}</span>
                <span><span style={{...s.catBadge, background:`${categoryColor(e.category)}20`, color:categoryColor(e.category)}}>{e.category}</span></span>
                <span style={{color:"rgba(255,255,255,0.35)"}}>{e.merchant||"-"}</span>
                <span><span style={{...s.typeBadge, background:e.type==="credit"?"rgba(0,187,136,0.15)":"rgba(255,107,107,0.15)", color:e.type==="credit"?"#00bb88":"#ff6b6b"}}>{e.type==="credit"?"Credit":"Debit"}</span></span>
                <span style={{color:e.type==="credit"?"#00bb88":"#ff6b6b",fontWeight:"600"}}>{e.type==="credit"?"+ ":"- "}{rupee}{e.amount.toLocaleString()}</span>
                <span className="del" style={s.deleteBtn} onClick={() => handleDelete(e._id)}>Delete</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const s = {
  shell:{display:"flex",minHeight:"100vh",background:"#080c14",fontFamily:"'Plus Jakarta Sans',sans-serif",position:"relative"},
  sidebar:{width:"210px",background:"rgba(8,12,30,0.85)",backdropFilter:"blur(20px)",padding:"24px 16px",display:"flex",flexDirection:"column",borderRight:"1px solid rgba(255,255,255,0.06)",position:"relative",zIndex:2},
  logo:{fontFamily:"'Syne',sans-serif",fontSize:"22px",marginBottom:"32px",padding:"0 8px",background:"linear-gradient(90deg,#0077ff,#00ffcc)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",fontWeight:"700"},
  nav:{display:"flex",flexDirection:"column",gap:"4px",flex:1},
  ni:{color:"rgba(255,255,255,0.4)",padding:"10px 14px",borderRadius:"12px",cursor:"pointer",fontSize:"14px",fontWeight:"500",transition:"all 0.2s"},
  active:{background:"linear-gradient(135deg,rgba(0,119,255,0.2),rgba(0,198,255,0.1))",color:"#00aaff",border:"1px solid rgba(0,119,255,0.3)"},
  main:{flex:1,padding:"32px",position:"relative",zIndex:2},
  topBar:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"24px"},
  heading:{fontFamily:"'Syne',sans-serif",fontSize:"28px",color:"#fff",fontWeight:"700",marginBottom:"4px"},
  sub:{color:"rgba(255,255,255,0.3)",fontSize:"14px"},
  addBtn:{background:"linear-gradient(135deg,#0077ff,#00c6ff)",color:"white",border:"none",padding:"10px 20px",borderRadius:"12px",cursor:"pointer",fontSize:"14px",fontWeight:"600",fontFamily:"'Syne',sans-serif",boxShadow:"0 4px 0 #005acc"},
  summaryCards:{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:"12px",marginBottom:"24px"},
  summaryCard:{background:"rgba(13,21,38,0.7)",backdropFilter:"blur(16px)",borderRadius:"16px",padding:"16px 20px",border:"1px solid rgba(255,255,255,0.06)"},
  summaryLabel:{fontSize:"12px",color:"rgba(255,255,255,0.3)",marginBottom:"6px",textTransform:"uppercase",letterSpacing:"0.5px"},
  summaryValue:{fontFamily:"'Syne',sans-serif",fontSize:"20px",fontWeight:"700"},
  formBox:{background:"rgba(13,21,38,0.8)",backdropFilter:"blur(16px)",borderRadius:"20px",padding:"24px",marginBottom:"24px",border:"1px solid rgba(255,255,255,0.06)"},
  formTitle:{fontFamily:"'Syne',sans-serif",fontSize:"16px",color:"#fff",marginBottom:"16px"},
  form:{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr 1fr auto",gap:"12px",alignItems:"end"},
  input:{padding:"10px 14px",borderRadius:"12px",border:"1px solid rgba(255,255,255,0.1)",background:"rgba(255,255,255,0.05)",color:"#fff",fontSize:"14px",outline:"none",fontFamily:"'Plus Jakarta Sans',sans-serif"},
  filters:{display:"flex",gap:"12px",marginBottom:"16px"},
  filterInput:{padding:"8px 14px",borderRadius:"12px",border:"1px solid rgba(255,255,255,0.1)",background:"rgba(13,21,38,0.8)",color:"rgba(255,255,255,0.6)",fontSize:"14px",outline:"none"},
  table:{background:"rgba(13,21,38,0.7)",backdropFilter:"blur(16px)",borderRadius:"20px",overflow:"hidden",border:"1px solid rgba(255,255,255,0.06)"},
  tableHeader:{display:"grid",gridTemplateColumns:"2fr 1fr 1fr 1fr 1fr 1fr",padding:"14px 20px",background:"rgba(0,119,255,0.1)",color:"rgba(255,255,255,0.5)",fontWeight:"600",fontSize:"13px",fontFamily:"'Syne',sans-serif",borderBottom:"1px solid rgba(255,255,255,0.06)"},
  tableRow:{display:"grid",gridTemplateColumns:"2fr 1fr 1fr 1fr 1fr 1fr",padding:"14px 20px",borderTop:"1px solid rgba(255,255,255,0.04)",fontSize:"14px",alignItems:"center",transition:"background 0.2s"},
  catBadge:{padding:"3px 10px",borderRadius:"99px",fontSize:"12px",fontWeight:"500"},
  typeBadge:{padding:"3px 10px",borderRadius:"99px",fontSize:"12px",fontWeight:"500"},
  deleteBtn:{color:"rgba(255,255,255,0.2)",cursor:"pointer",fontWeight:"500",transition:"color 0.2s"},
};

export default Expenses;
