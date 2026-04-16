import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

const COLORS = ["#0077ff","#00c6ff","#00bb88","#00ddff","#00eebb","#50aaff","#0055ff","#00aaff"];

const BG = () => {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animId;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);
    const particles = Array.from({length:100}, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random()-0.5)*0.5,
      vy: (Math.random()-0.5)*0.5,
      r: Math.random()*2+0.8,
      opacity: Math.random()*0.8+0.4,
      color: Math.random()>0.5?"0,160,255":"0,230,255",
      pulse: Math.random()*Math.PI*2,
    }));
    const orbs = [
      {x:0.15,y:0.2,r:280,color:"0,100,255",op:0.08},
      {x:0.85,y:0.75,r:320,color:"0,180,255",op:0.07},
      {x:0.5,y:0.45,r:200,color:"0,120,220",op:0.05},
    ];
    let t = 0;
    const draw = () => {
      animId = requestAnimationFrame(draw);
      t += 0.006;
      const W = canvas.width, H = canvas.height;
      ctx.fillStyle = "#080c14";
      ctx.fillRect(0,0,W,H);
      orbs.forEach((o,i) => {
        const x = o.x*W + Math.sin(t+i)*50;
        const y = o.y*H + Math.cos(t*0.7+i)*35;
        const g = ctx.createRadialGradient(x,y,0,x,y,o.r);
        g.addColorStop(0,`rgba(${o.color},${o.op})`);
        g.addColorStop(1,"transparent");
        ctx.fillStyle = g;
        ctx.fillRect(0,0,W,H);
      });
      ctx.strokeStyle = "rgba(0,100,255,0.04)";
      ctx.lineWidth = 1;
      for(let i=0;i<W;i+=80){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,H);ctx.stroke();}
      for(let i=0;i<H;i+=80){ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(W,i);ctx.stroke();}
      particles.forEach(p => {
        p.x+=p.vx; p.y+=p.vy; p.pulse+=0.05;
        if(p.x<0)p.x=W; if(p.x>W)p.x=0;
        if(p.y<0)p.y=H; if(p.y>H)p.y=0;
        const glow = p.opacity*(0.8+Math.sin(p.pulse)*0.2);
        ctx.beginPath();
        ctx.arc(p.x,p.y,p.r*3,0,Math.PI*2);
        ctx.fillStyle=`rgba(${p.color},${glow*0.2})`;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
        ctx.fillStyle=`rgba(${p.color},${glow})`;
        ctx.fill();
      });
    };
    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={canvasRef} style={{position:"fixed",top:0,left:0,width:"100vw",height:"100vh",zIndex:0,pointerEvents:"none"}}/>;
};

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const now = new Date();
  const rupee = "\u20B9";

  useEffect(() => {
    api.get(`/expenses/summary?month=${now.getMonth()+1}&year=${now.getFullYear()}`)
      .then(res => setSummary(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = () => { logout(); navigate("/login"); };
  const chartData = summary?.summary?.map(s => ({ name: s._id, value: s.total })) || [];
  const topCategory = summary?.summary?.[0];

  const getGreeting = () => {
    const h = now.getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  };

  if (loading) return (
    <>
      <BG/>
      <div style={{display:"flex",alignItems:"center",justifyContent:"center",height:"100vh",fontFamily:"'Syne',sans-serif",color:"rgba(255,255,255,0.4)",fontSize:"18px",position:"relative",zIndex:2}}>
        Loading...
      </div>
    </>
  );

  return (
    <div style={s.shell}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600&family=Syne:wght@600;700&display=swap');
        .ni:hover{background:rgba(255,255,255,0.06)!important;color:rgba(255,255,255,0.8)!important}
        .dcard:hover{border-color:rgba(0,119,255,0.5)!important;transform:translateY(-5px)!important;box-shadow:0 20px 40px rgba(0,119,255,0.15)!important}
        @keyframes bob0{0%,100%{transform:perspective(800px) rotateX(4deg) translateY(0)}50%{transform:perspective(800px) rotateX(4deg) translateY(-8px)}}
        @keyframes bob1{0%,100%{transform:perspective(800px) rotateX(4deg) translateY(0)}50%{transform:perspective(800px) rotateX(4deg) translateY(-8px)}}
        @keyframes bob2{0%,100%{transform:perspective(800px) rotateX(4deg) translateY(0)}50%{transform:perspective(800px) rotateX(4deg) translateY(-8px)}}
        .card0{animation:bob0 3.5s ease-in-out infinite}
        .card1{animation:bob1 3.5s ease-in-out infinite 0.4s}
        .card2{animation:bob2 3.5s ease-in-out infinite 0.8s}
      `}</style>

      <BG/>

      <div style={s.sidebar}>
        <div style={s.logo}>FinTrack</div>
        <nav style={s.nav}>
          <div style={{...s.ni,...s.active}}>Dashboard</div>
          <div style={s.ni} className="ni" onClick={() => navigate("/expenses")}>Expenses</div>
          <div style={s.ni} className="ni" onClick={() => navigate("/budgets")}>Budgets</div>
          <div style={s.ni} className="ni" onClick={() => navigate("/projects")}>Projects</div>
        </nav>
        <div style={s.ni} className="ni" onClick={handleLogout}>Logout</div>
      </div>

      <div style={s.main}>
        <div style={s.header}>
          <h1 style={s.greeting}>{getGreeting()}, {user?.name?.split(" ")[0]}!</h1>
          <p style={s.sub}>Here is your spending overview for {now.toLocaleString("default",{month:"long"})} {now.getFullYear()}</p>
        </div>

        <div style={s.cards}>
          {[
            {label:"Total spent", value:`${rupee}${summary?.totalSpent?.toLocaleString()||0}`, sub:"This month", badge:"\u25C6", bg:"rgba(0,119,255,0.15)", color:"#0077ff", cls:"card0"},
            {label:"Categories", value:summary?.summary?.length||0, sub:"Active this month", badge:"#", bg:"rgba(0,198,255,0.15)", color:"#00c6ff", cls:"card1"},
            {label:"Top category", value:topCategory?._id||"N/A", sub:topCategory?`${rupee}${topCategory.total.toLocaleString()} spent`:"No data", badge:"\u25B2", bg:"rgba(0,187,136,0.15)", color:"#00bb88", cls:"card2"},
          ].map((c,i) => (
            <div key={i} className={`dcard ${c.cls}`} style={s.card}>
              <div style={{...s.cardBadge, background:c.bg, color:c.color}}>{c.badge}</div>
              <div style={s.cardLabel}>{c.label}</div>
              <div style={{...s.cardVal, color:c.color}}>{c.value}</div>
              <div style={s.cardSub}>{c.sub}</div>
            </div>
          ))}
        </div>

        <div style={s.charts}>
          <div style={s.cbox}>
            <h3 style={s.ctitle}>Spending by category</h3>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={3} label={({name})=>name}>
                  {chartData.map((_,i) => <Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
                </Pie>
                <Tooltip formatter={v=>`${rupee}${v.toLocaleString()}`} contentStyle={{background:"#0d1526",border:"1px solid rgba(255,255,255,0.1)",borderRadius:"12px",color:"#fff"}}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div style={s.cbox}>
            <h3 style={s.ctitle}>Top categories</h3>
            {chartData.slice(0,5).map((item,i) => (
              <div key={i} style={s.barRow}>
                <div style={s.bl}>{item.name}</div>
                <div style={s.bt}>
                  <div style={{...s.bf, width:`${Math.round((item.value/chartData[0].value)*100)}%`, background:COLORS[i%COLORS.length]}}/>
                </div>
                <div style={{...s.ba, color:COLORS[i%COLORS.length]}}>{rupee}{Math.round(item.value/1000)}K</div>
              </div>
            ))}
          </div>
        </div>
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
  header:{marginBottom:"28px"},
  greeting:{fontFamily:"'Syne',sans-serif",fontSize:"28px",color:"#fff",marginBottom:"4px",fontWeight:"700"},
  sub:{color:"rgba(255,255,255,0.3)",fontSize:"14px"},
  cards:{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:"20px",marginBottom:"28px"},
  card:{background:"rgba(13,21,38,0.75)",backdropFilter:"blur(16px)",borderRadius:"20px",padding:"22px",position:"relative",cursor:"pointer",transition:"all 0.3s",border:"1px solid rgba(255,255,255,0.08)"},
  cardBadge:{position:"absolute",top:"16px",right:"16px",width:"36px",height:"36px",borderRadius:"10px",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"16px",fontWeight:"700"},
  cardLabel:{fontSize:"11px",color:"rgba(255,255,255,0.3)",marginBottom:"10px",textTransform:"uppercase",letterSpacing:"0.8px"},
  cardVal:{fontFamily:"'Syne',sans-serif",fontSize:"28px",fontWeight:"700",marginBottom:"6px"},
  cardSub:{fontSize:"12px",color:"rgba(255,255,255,0.3)"},
  charts:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"16px"},
  cbox:{background:"rgba(13,21,38,0.75)",backdropFilter:"blur(16px)",borderRadius:"20px",padding:"22px",border:"1px solid rgba(255,255,255,0.06)"},
  ctitle:{fontFamily:"'Syne',sans-serif",fontSize:"15px",color:"#fff",marginBottom:"16px",fontWeight:"600"},
  barRow:{display:"flex",alignItems:"center",gap:"10px",marginBottom:"12px"},
  bl:{fontSize:"12px",color:"rgba(255,255,255,0.3)",width:"90px",flexShrink:0},
  bt:{flex:1,height:"8px",background:"rgba(255,255,255,0.06)",borderRadius:"99px",overflow:"hidden"},
  bf:{height:"100%",borderRadius:"99px"},
  ba:{fontSize:"12px",width:"36px",textAlign:"right",flexShrink:0},
};

export default Dashboard;
