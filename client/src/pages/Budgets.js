import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import toast from "react-hot-toast";

const CATEGORIES = ["Food","Transport","Shopping","Entertainment","Health","Utilities","Rent","Education","Subscriptions","Other"];

const BG = () => {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animId;
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);
    const particles = Array.from({length:100}, () => ({
      x: Math.random()*window.innerWidth, y: Math.random()*window.innerHeight,
      vx:(Math.random()-0.5)*0.5, vy:(Math.random()-0.5)*0.5,
      r:Math.random()*2+0.8, opacity:Math.random()*0.8+0.4,
      color:Math.random()>0.5?"0,160,255":"0,230,255",
      pulse:Math.random()*Math.PI*2,
    }));
    const orbs = [
      {x:0.15,y:0.2,r:280,color:"0,100,255",op:0.08},
      {x:0.85,y:0.75,r:320,color:"0,180,255",op:0.07},
      {x:0.5,y:0.45,r:200,color:"0,120,220",op:0.05},
    ];
    let t=0;
    const draw = () => {
      animId = requestAnimationFrame(draw);
      t += 0.006;
      const W=canvas.width, H=canvas.height;
      ctx.fillStyle="#080c14"; ctx.fillRect(0,0,W,H);
      orbs.forEach((o,i) => {
        const x=o.x*W+Math.sin(t+i)*50, y=o.y*H+Math.cos(t*0.7+i)*35;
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
        ctx.beginPath(); ctx.arc(p.x,p.y,p.r*3,0,Math.PI*2);
        ctx.fillStyle=`rgba(${p.color},${glow*0.2})`; ctx.fill();
        ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
        ctx.fillStyle=`rgba(${p.color},${glow})`; ctx.fill();
      });
    };
    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={canvasRef} style={{position:"fixed",top:0,left:0,width:"100vw",height:"100vh",zIndex:0,pointerEvents:"none"}}/>;
};

const Budgets = () => {
  const navigate = useNavigate();
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ category:"Food", limit:"", alertAt:80 });
  const now = new Date();
  const rupee = "\u20B9";

  const fetchBudgets = () => {
    api.get(`/budgets?month=${now.getMonth()+1}&year=${now.getFullYear()}`)
      .then(res => setBudgets(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchBudgets(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/budgets", {...form, month:now.getMonth()+1, year:now.getFullYear()});
      toast.success("Budget created!");
      setShowForm(false);
      setForm({ category:"Food", limit:"", alertAt:80 });
      fetchBudgets();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/budgets/${id}`);
      toast.success("Deleted!");
      fetchBudgets();
    } catch (err) {
      toast.error("Failed to delete");
    }
  };

  const getPct = (spent, limit) => Math.min((spent/limit)*100, 100);
  const getColor = (spent, limit) => {
    const p = getPct(spent, limit);
    if (p >= 100) return "#ff6b6b";
    if (p >= 80) return "#ffaa00";
    return "#00bb88";
  };
  const getBarBg = (spent, limit) => {
    const p = getPct(spent, limit);
    if (p >= 100) return "linear-gradient(135deg,#ff6b6b,#ff4444)";
    if (p >= 80) return "linear-gradient(135deg,#ffaa00,#ff8800)";
    return "linear-gradient(135deg,#00bb88,#00ffcc)";
  };

  return (
    <div style={s.shell}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600&family=Syne:wght@600;700&display=swap');
        .ni:hover{background:rgba(255,255,255,0.06)!important;color:rgba(255,255,255,0.8)!important}
        .bcard:hover{border-color:rgba(0,119,255,0.4)!important;transform:translateY(-4px)!important;box-shadow:0 20px 40px rgba(0,119,255,0.15)!important}
        .del:hover{color:#ff6b6b!important}
      `}</style>
      <BG/>
      <div style={s.sidebar}>
        <div style={s.logo}>FinTrack</div>
        <nav style={s.nav}>
          <div style={s.ni} className="ni" onClick={() => navigate("/")}>Dashboard</div>
          <div style={s.ni} className="ni" onClick={() => navigate("/expenses")}>Expenses</div>
          <div style={{...s.ni,...s.active}}>Budgets</div>
          <div style={s.ni} className="ni" onClick={() => navigate("/projects")}>Projects</div>
        </nav>
        <div style={s.ni} className="ni" onClick={() => { localStorage.removeItem("token"); localStorage.removeItem("user"); navigate("/login"); }}>Logout</div>
      </div>

      <div style={s.main}>
        <div style={s.topBar}>
          <div>
            <h1 style={s.heading}>Budgets</h1>
            <p style={s.sub}>{now.toLocaleString("default",{month:"long"})} {now.getFullYear()}</p>
          </div>
          <button style={s.addBtn} onClick={() => setShowForm(!showForm)}>+ Add budget</button>
        </div>

        {showForm && (
          <div style={s.formBox}>
            <h3 style={s.formTitle}>New budget</h3>
            <form onSubmit={handleSubmit} style={s.form}>
              <select style={s.input} value={form.category} onChange={e => setForm({...form, category:e.target.value})}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
              <input style={s.input} placeholder={`Monthly limit (${rupee})`} type="number" value={form.limit} onChange={e => setForm({...form, limit:e.target.value})} required />
              <input style={s.input} placeholder="Alert at %" type="number" value={form.alertAt} onChange={e => setForm({...form, alertAt:e.target.value})} />
              <button style={s.addBtn} type="submit">Save</button>
            </form>
          </div>
        )}

        {loading ? <p style={{color:"rgba(255,255,255,0.3)"}}>Loading...</p> : (
          <div style={s.grid}>
            {budgets.map(b => (
              <div key={b._id} className="bcard" style={s.card}>
                <div style={s.cardTop}>
                  <h3 style={s.catName}>{b.category}</h3>
                  <span className="del" style={s.deleteBtn} onClick={() => handleDelete(b._id)}>Delete</span>
                </div>
                <div style={s.amounts}>
                  <span style={{fontSize:"16px",fontWeight:"600",color:getColor(b.spent,b.limit)}}>{rupee}{(b.spent||0).toLocaleString()}</span>
                  <span style={{fontSize:"13px",color:"rgba(255,255,255,0.3)"}}>of {rupee}{b.limit.toLocaleString()}</span>
                </div>
                <div style={s.barBg}>
                  <div style={{...s.barFill, width:`${getPct(b.spent,b.limit)}%`, background:getBarBg(b.spent,b.limit)}}/>
                </div>
                <div style={s.pctRow}>
                  <span style={{color:getColor(b.spent,b.limit), fontWeight:"600", fontSize:"13px"}}>
                    {Math.round(getPct(b.spent,b.limit))}% used
                  </span>
                  <span style={{fontSize:"13px",color:"rgba(255,255,255,0.3)"}}>
                    {rupee}{Math.max(b.limit-(b.spent||0),0).toLocaleString()} left
                  </span>
                </div>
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
  sidebar:{width:"210px",background:"rgba(8,12,30,0.9)",backdropFilter:"blur(20px)",padding:"24px 16px",display:"flex",flexDirection:"column",borderRight:"1px solid rgba(255,255,255,0.06)",position:"relative",zIndex:2},
  logo:{fontFamily:"'Syne',sans-serif",fontSize:"22px",marginBottom:"32px",padding:"0 8px",background:"linear-gradient(90deg,#0077ff,#00ffcc)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",fontWeight:"700"},
  nav:{display:"flex",flexDirection:"column",gap:"4px",flex:1},
  ni:{color:"rgba(255,255,255,0.4)",padding:"10px 14px",borderRadius:"12px",cursor:"pointer",fontSize:"14px",fontWeight:"500",transition:"all 0.2s"},
  active:{background:"linear-gradient(135deg,rgba(0,119,255,0.2),rgba(0,198,255,0.1))",color:"#00aaff",border:"1px solid rgba(0,119,255,0.3)"},
  main:{flex:1,padding:"32px",position:"relative",zIndex:2},
  topBar:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"24px"},
  heading:{fontFamily:"'Syne',sans-serif",fontSize:"28px",color:"#fff",fontWeight:"700",marginBottom:"4px"},
  sub:{color:"rgba(255,255,255,0.3)",fontSize:"14px"},
  addBtn:{background:"linear-gradient(135deg,#0077ff,#00c6ff)",color:"white",border:"none",padding:"10px 20px",borderRadius:"12px",cursor:"pointer",fontSize:"14px",fontWeight:"600",fontFamily:"'Syne',sans-serif",boxShadow:"0 4px 0 #005acc"},
  formBox:{background:"rgba(13,21,38,0.8)",backdropFilter:"blur(16px)",borderRadius:"20px",padding:"24px",marginBottom:"24px",border:"1px solid rgba(255,255,255,0.08)"},
  formTitle:{fontFamily:"'Syne',sans-serif",fontSize:"16px",color:"#fff",marginBottom:"16px"},
  form:{display:"grid",gridTemplateColumns:"1fr 1fr 1fr auto",gap:"12px",alignItems:"end"},
  input:{padding:"10px 14px",borderRadius:"12px",border:"1px solid rgba(255,255,255,0.1)",background:"rgba(255,255,255,0.05)",color:"#fff",fontSize:"14px",outline:"none",fontFamily:"'Plus Jakarta Sans',sans-serif"},
  grid:{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))",gap:"16px"},
  card:{background:"rgba(13,21,38,0.75)",backdropFilter:"blur(16px)",borderRadius:"20px",padding:"20px",border:"1px solid rgba(255,255,255,0.08)",transition:"all 0.3s",cursor:"default"},
  cardTop:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"12px"},
  catName:{fontFamily:"'Syne',sans-serif",fontSize:"16px",color:"#fff",fontWeight:"600"},
  deleteBtn:{color:"rgba(255,255,255,0.2)",cursor:"pointer",fontSize:"13px",transition:"color 0.2s"},
  barBg:{background:"rgba(255,255,255,0.06)",borderRadius:"99px",height:"8px",marginBottom:"10px",overflow:"hidden"},
  barFill:{height:"100%",borderRadius:"99px",transition:"width 0.8s ease"},
  pctRow:{display:"flex",justifyContent:"space-between"},
  amounts:{display:"flex",justifyContent:"space-between",marginBottom:"10px"},
};

export default Budgets;
