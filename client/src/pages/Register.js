import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(name, email, password);
      toast.success("Welcome to FinTrack!");
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.container}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600&family=Syne:wght@600;700&display=swap');
        .input:focus{border-color:#0077ff!important;box-shadow:0 0 0 3px rgba(0,119,255,0.15)!important}
        .btn:hover{transform:translateY(-2px)!important;box-shadow:0 6px 0 #005acc,0 10px 24px rgba(0,119,255,0.4)!important}
      `}</style>
      <div style={s.left}>
        <div style={s.leftInner}>
          <div style={s.bigLogo}>FinTrack</div>
          <p style={s.tagline}>Join thousands managing their finances smarter</p>
          <div style={s.features}>
            {["Free to get started","Beautiful spending insights","Set and track budgets","Built-in project tracker"].map((f,i) => (
              <div key={i} style={s.feature}>
                <div style={s.featureDot}></div>
                <span>{f}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div style={s.right}>
        <div style={s.card}>
          <h2 style={s.title}>Create your account</h2>
          <p style={s.sub}>Start tracking your expenses today</p>
          <form onSubmit={handleSubmit} style={s.form}>
            <div style={s.field}>
              <label style={s.label}>Full name</label>
              <input className="input" style={s.input} type="text" placeholder="Your name" value={name} onChange={e => setName(e.target.value)} required />
            </div>
            <div style={s.field}>
              <label style={s.label}>Email</label>
              <input className="input" style={s.input} type="email" placeholder="you@email.com" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <div style={s.field}>
              <label style={s.label}>Password</label>
              <input className="input" style={s.input} type="password" placeholder="Min 6 characters" value={password} onChange={e => setPassword(e.target.value)} required />
            </div>
            <button className="btn" style={s.button} type="submit" disabled={loading}>
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>
          <p style={s.link}>Already have an account? <Link to="/login" style={{color:"#0077ff",fontWeight:"600"}}>Sign in</Link></p>
        </div>
      </div>
    </div>
  );
};

const s = {
  container:{minHeight:"100vh",display:"flex",fontFamily:"'Plus Jakarta Sans',sans-serif"},
  left:{width:"45%",background:"linear-gradient(135deg,#0055ff,#00aaee)",display:"flex",alignItems:"center",justifyContent:"center",padding:"48px"},
  leftInner:{color:"#fff"},
  bigLogo:{fontFamily:"'Syne',sans-serif",fontSize:"42px",fontWeight:"700",marginBottom:"12px",letterSpacing:"-1px"},
  tagline:{fontSize:"16px",opacity:0.85,marginBottom:"48px"},
  features:{display:"flex",flexDirection:"column",gap:"16px"},
  feature:{display:"flex",alignItems:"center",gap:"12px",fontSize:"15px",opacity:0.9},
  featureDot:{width:"8px",height:"8px",borderRadius:"50%",background:"#fff",flexShrink:0},
  right:{flex:1,display:"flex",alignItems:"center",justifyContent:"center",background:"#e8f4ff",padding:"48px"},
  card:{background:"#fff",padding:"40px",borderRadius:"24px",width:"100%",maxWidth:"400px",boxShadow:"0 20px 60px rgba(0,119,255,0.12)"},
  title:{fontFamily:"'Syne',sans-serif",fontSize:"26px",color:"#003580",marginBottom:"8px",fontWeight:"700"},
  sub:{fontSize:"14px",color:"#50aaff",marginBottom:"28px"},
  form:{display:"flex",flexDirection:"column",gap:"16px"},
  field:{display:"flex",flexDirection:"column",gap:"6px"},
  label:{fontSize:"13px",color:"#003580",fontWeight:"500"},
  input:{padding:"12px 16px",borderRadius:"12px",border:"1.5px solid #cce4ff",fontSize:"15px",outline:"none",fontFamily:"'Plus Jakarta Sans',sans-serif",transition:"all 0.2s"},
  button:{padding:"14px",borderRadius:"12px",background:"linear-gradient(135deg,#0077ff,#00c6ff)",color:"white",border:"none",fontSize:"16px",cursor:"pointer",fontWeight:"600",fontFamily:"'Syne',sans-serif",boxShadow:"0 4px 0 #005acc,0 8px 20px rgba(0,119,255,0.3)",transition:"all 0.2s"},
  link:{textAlign:"center",marginTop:"16px",color:"#50aaff",fontSize:"14px"},
};

export default Register;
