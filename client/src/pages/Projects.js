import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import toast from "react-hot-toast";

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

const Projects = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [selected, setSelected] = useState(null);
  const [epics, setEpics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name:"", description:"" });

  const fetchProjects = () => {
    api.get("/projects")
      .then(res => setProjects(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  const fetchEpics = (projectId) => {
    api.get("/epics/project/" + projectId)
      .then(res => setEpics(res.data))
      .catch(err => console.error(err));
  };

  useEffect(() => { fetchProjects(); }, []);

  const handleSelectProject = (p) => {
    setSelected(p);
    fetchEpics(p._id);
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      await api.post("/projects", form);
      toast.success("Project created!");
      setShowForm(false);
      setForm({ name:"", description:"" });
      fetchProjects();
    } catch (err) {
      toast.error("Failed to create project");
    }
  };

  const statusColor = (status) => {
    if (status === "done") return {bg:"rgba(0,187,136,0.15)",color:"#00bb88"};
    if (status === "in-progress") return {bg:"rgba(0,119,255,0.15)",color:"#0077ff"};
    return {bg:"rgba(255,255,255,0.08)",color:"rgba(255,255,255,0.4)"};
  };

  const priorityColor = (priority) => {
    if (priority === "high") return {bg:"rgba(255,107,107,0.15)",color:"#ff6b6b"};
    if (priority === "medium") return {bg:"rgba(255,170,0,0.15)",color:"#ffaa00"};
    return {bg:"rgba(0,187,136,0.15)",color:"#00bb88"};
  };

  return (
    <div style={s.shell}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600&family=Syne:wght@600;700&display=swap');
        .ni:hover{background:rgba(255,255,255,0.06)!important;color:rgba(255,255,255,0.8)!important}
        .pcard:hover{border-color:rgba(0,119,255,0.4)!important;box-shadow:0 8px 30px rgba(0,119,255,0.15)!important}
        .ecard:hover{border-color:rgba(0,119,255,0.3)!important;transform:translateY(-2px)!important}
      `}</style>

      <BG/>

      <div style={s.sidebar}>
        <div style={s.logo}>FinTrack</div>
        <nav style={s.nav}>
          <div style={s.ni} className="ni" onClick={() => navigate("/")}>Dashboard</div>
          <div style={s.ni} className="ni" onClick={() => navigate("/expenses")}>Expenses</div>
          <div style={s.ni} className="ni" onClick={() => navigate("/budgets")}>Budgets</div>
          <div style={{...s.ni,...s.active}}>Projects</div>
        </nav>
        <div style={s.ni} className="ni" onClick={() => { localStorage.removeItem("token"); localStorage.removeItem("user"); navigate("/login"); }}>Logout</div>
      </div>

      <div style={s.main}>
        <div style={s.topBar}>
          <div>
            <h1 style={s.heading}>Projects</h1>
            <p style={s.sub}>Manage your agile projects and epics</p>
          </div>
          <button style={s.addBtn} onClick={() => setShowForm(!showForm)}>+ New project</button>
        </div>

        {showForm && (
          <div style={s.formBox}>
            <h3 style={s.formTitle}>New project</h3>
            <form onSubmit={handleCreateProject} style={s.form}>
              <input style={s.input} placeholder="Project name" value={form.name} onChange={e => setForm({...form, name:e.target.value})} required />
              <input style={s.input} placeholder="Description" value={form.description} onChange={e => setForm({...form, description:e.target.value})} />
              <button style={s.addBtn} type="submit">Create</button>
            </form>
          </div>
        )}

        <div style={s.layout}>
          <div style={s.projectList}>
            <h3 style={s.sectionTitle}>All projects</h3>
            {loading ? <p style={{color:"rgba(255,255,255,0.3)"}}>Loading...</p> : projects.map(p => (
              <div key={p._id} className="pcard" style={{...s.projectCard, ...(selected?._id===p._id ? s.projectCardActive : {})}} onClick={() => handleSelectProject(p)}>
                <div style={s.projectTop}>
                  <h4 style={s.projectName}>{p.name}</h4>
                  <span style={{...s.badge, ...statusColor(p.status)}}>{p.status}</span>
                </div>
                <p style={s.projectDesc}>{p.description}</p>
                <div style={s.memberCount}>{p.members?.length||0} members</div>
              </div>
            ))}
          </div>

          <div style={s.epicSection}>
            {selected ? (
              <>
                <h3 style={s.sectionTitle}>{selected.name} — Epics</h3>
                {epics.length === 0 ? (
                  <div style={s.empty}>No epics yet for this project</div>
                ) : epics.map(epic => (
                  <div key={epic._id} className="ecard" style={s.epicCard}>
                    <div style={s.epicTop}>
                      <h4 style={s.epicTitle}>{epic.title}</h4>
                      <span style={{...s.badge, ...statusColor(epic.status)}}>{epic.status}</span>
                    </div>
                    {epic.description && <p style={s.epicDesc}>{epic.description}</p>}
                    <div style={s.epicBottom}>
                      <span style={{...s.badge, ...priorityColor(epic.priority)}}>{epic.priority} priority</span>
                    </div>
                  </div>
                ))}
              </>
            ) : (
              <div style={s.emptyState}>
                <p style={{color:"rgba(255,255,255,0.3)",fontSize:"15px"}}>Select a project to view its epics</p>
              </div>
            )}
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
  topBar:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"24px"},
  heading:{fontFamily:"'Syne',sans-serif",fontSize:"28px",color:"#fff",fontWeight:"700",marginBottom:"4px"},
  sub:{color:"rgba(255,255,255,0.3)",fontSize:"14px"},
  addBtn:{background:"linear-gradient(135deg,#0077ff,#00c6ff)",color:"white",border:"none",padding:"10px 20px",borderRadius:"12px",cursor:"pointer",fontSize:"14px",fontWeight:"600",fontFamily:"'Syne',sans-serif",boxShadow:"0 4px 0 #005acc"},
  formBox:{background:"rgba(13,21,38,0.8)",backdropFilter:"blur(16px)",borderRadius:"20px",padding:"24px",marginBottom:"24px",border:"1px solid rgba(255,255,255,0.08)"},
  formTitle:{fontFamily:"'Syne',sans-serif",fontSize:"16px",color:"#fff",marginBottom:"16px"},
  form:{display:"grid",gridTemplateColumns:"1fr 1fr auto",gap:"12px",alignItems:"end"},
  input:{padding:"10px 14px",borderRadius:"12px",border:"1px solid rgba(255,255,255,0.1)",background:"rgba(255,255,255,0.05)",color:"#fff",fontSize:"14px",outline:"none",fontFamily:"'Plus Jakarta Sans',sans-serif"},
  layout:{display:"grid",gridTemplateColumns:"280px 1fr",gap:"16px"},
  projectList:{display:"flex",flexDirection:"column",gap:"10px"},
  sectionTitle:{fontFamily:"'Syne',sans-serif",fontSize:"13px",color:"rgba(255,255,255,0.4)",marginBottom:"12px",fontWeight:"600",textTransform:"uppercase",letterSpacing:"1px"},
  projectCard:{background:"rgba(13,21,38,0.75)",backdropFilter:"blur(16px)",borderRadius:"16px",padding:"16px",cursor:"pointer",border:"1px solid rgba(255,255,255,0.06)",transition:"all 0.2s"},
  projectCardActive:{borderColor:"#0077ff",background:"rgba(0,119,255,0.08)"},
  projectTop:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"6px"},
  projectName:{fontFamily:"'Syne',sans-serif",fontSize:"15px",color:"#fff",fontWeight:"600"},
  projectDesc:{fontSize:"12px",color:"rgba(255,255,255,0.3)",marginBottom:"8px"},
  memberCount:{fontSize:"11px",color:"rgba(255,255,255,0.2)"},
  badge:{fontSize:"11px",padding:"3px 10px",borderRadius:"99px",fontWeight:"500"},
  epicSection:{display:"flex",flexDirection:"column",gap:"10px"},
  epicCard:{background:"rgba(13,21,38,0.75)",backdropFilter:"blur(16px)",borderRadius:"16px",padding:"18px",border:"1px solid rgba(255,255,255,0.06)",transition:"all 0.2s"},
  epicTop:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"8px"},
  epicTitle:{fontFamily:"'Syne',sans-serif",fontSize:"15px",color:"#fff",fontWeight:"600"},
  epicDesc:{fontSize:"13px",color:"rgba(255,255,255,0.3)",marginBottom:"10px"},
  epicBottom:{display:"flex",gap:"8px"},
  empty:{color:"rgba(255,255,255,0.3)",fontSize:"14px",padding:"20px"},
  emptyState:{display:"flex",alignItems:"center",justifyContent:"center",background:"rgba(13,21,38,0.75)",backdropFilter:"blur(16px)",borderRadius:"20px",padding:"60px",border:"1px solid rgba(255,255,255,0.06)"},
};

export default Projects;
