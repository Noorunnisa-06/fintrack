import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showButtons, setShowButtons] = useState(false);
  const [panel, setPanel] = useState(null);
  const { login } = useAuth();
  const navigate = useNavigate();
  const canvasRef = useRef(null);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
    script.onload = () => initScene();
    document.head.appendChild(script);
    return () => { if(document.head.contains(script)) document.head.removeChild(script); };
  }, []);

  const initScene = () => {
    const canvas = canvasRef.current;
    if (!canvas || !window.THREE) return;
    const THREE = window.THREE;
    const W = canvas.parentElement.clientWidth;
    const H = window.innerHeight;
    canvas.width = W; canvas.height = H;
    const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true});
    renderer.setSize(W, H);
    renderer.shadowMap.enabled = true;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, W/H, 0.1, 100);
    camera.position.set(0, 1.5, 6);
    camera.lookAt(0, 0, 0);
    scene.add(new THREE.AmbientLight(0x111111, 2));
    const topLight = new THREE.SpotLight(0xff2200, 8, 20, Math.PI/4, 0.3);
    topLight.position.set(0, 8, 2); topLight.castShadow = true; scene.add(topLight);
    const fillLight = new THREE.PointLight(0x0044ff, 3, 15);
    fillLight.position.set(-4, 2, 4); scene.add(fillLight);
    const rimLight = new THREE.PointLight(0x0077ff, 2, 10);
    rimLight.position.set(4, -1, -2); scene.add(rimLight);
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(3,3,0.15,64), new THREE.MeshPhongMaterial({color:0x0a0a0a,shininess:200,specular:0x333333}));
    floor.position.y = -1.8; scene.add(floor);
    const topRing = new THREE.Mesh(new THREE.CylinderGeometry(1.4,1.4,0.4,64,1,true), new THREE.MeshPhongMaterial({color:0x880000,shininess:100,side:THREE.DoubleSide,transparent:true,opacity:0.85}));
    topRing.position.set(0,3.5,0); scene.add(topRing);
    const cardGroup = new THREE.Group(); scene.add(cardGroup);
    const cardW=3.2, cardH=1.8, cardD=0.045;
    const card = new THREE.Mesh(new THREE.BoxGeometry(cardW,cardH,cardD), new THREE.MeshPhongMaterial({color:0x111111,shininess:220,specular:0x777777}));
    card.castShadow = true; cardGroup.add(card);
    const cardEdge = new THREE.Mesh(new THREE.BoxGeometry(cardW+0.01,cardH+0.01,cardD+0.005), new THREE.MeshPhongMaterial({color:0x222222,shininess:300,specular:0x999999}));
    cardGroup.add(cardEdge);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(cardW,0.28,cardD+0.002), new THREE.MeshPhongMaterial({color:0x1a1a1a,shininess:50}));
    strip.position.set(0,0.5,0); cardGroup.add(strip);
    const chip = new THREE.Mesh(new THREE.BoxGeometry(0.32,0.26,cardD+0.006), new THREE.MeshPhongMaterial({color:0xccaa44,shininess:180,specular:0xffee88}));
    chip.position.set(-0.85,0.05,0); cardGroup.add(chip);
    for(let i=-2;i<=2;i++){
      const cl = new THREE.Mesh(new THREE.BoxGeometry(0.32,0.005,cardD+0.007), new THREE.MeshPhongMaterial({color:0xaa8822}));
      cl.position.set(-0.85,0.05+i*0.042,0); cardGroup.add(cl);
    }
    const logoMat = new THREE.MeshPhongMaterial({color:0x0077ff,shininess:200,specular:0x00aaff});
    const logo1 = new THREE.Mesh(new THREE.TorusGeometry(0.12,0.025,16,32), logoMat);
    logo1.position.set(0.9,0.55,cardD/2+0.005); cardGroup.add(logo1);
    const logo2 = new THREE.Mesh(new THREE.TorusGeometry(0.12,0.025,16,32), logoMat.clone());
    logo2.position.set(1.1,0.55,cardD/2+0.005); cardGroup.add(logo2);
    for(let i=1;i<=3;i++){
      const w = new THREE.Mesh(new THREE.TorusGeometry(0.08*i,0.008,8,32,Math.PI), new THREE.MeshPhongMaterial({color:0xffffff,transparent:true,opacity:0.6}));
      w.position.set(0.9,-0.3,cardD/2+0.005); w.rotation.z = Math.PI/4; cardGroup.add(w);
    }
    const sphereMat = new THREE.MeshPhongMaterial({color:0xbbbbbb,shininess:400,specular:0xffffff});
    const sData=[{x:2.2,y:0.9,z:0.3,r:0.13},{x:2.0,y:-0.6,z:0.4,r:0.10},{x:-2.1,y:0.5,z:0.2,r:0.12},{x:-1.8,y:-0.8,z:0.5,r:0.09},{x:0.3,y:1.4,z:0.6,r:0.08},{x:-0.5,y:-1.3,z:0.4,r:0.11}];
    const spheres = sData.map(p=>{
      const m = new THREE.Mesh(new THREE.SphereGeometry(p.r,24,24), sphereMat.clone());
      m.position.set(p.x,p.y,p.z);
      m.userData={ox:p.x,oy:p.y,oz:p.z,phase:Math.random()*Math.PI*2};
      scene.add(m); return m;
    });
    cardGroup.rotation.set(0.3,0,0.15);
    cardGroup.position.set(0,0.3,0);
    let t=0, phase="spin", flatT=0, transformed=false;
    const animate = () => {
      requestAnimationFrame(animate);
      t += 0.01;
      spheres.forEach(s=>{
        s.position.x=s.userData.ox+Math.sin(t*0.8+s.userData.phase)*0.08;
        s.position.y=s.userData.oy+Math.sin(t*1.1+s.userData.phase+1)*0.12;
        s.position.z=s.userData.oz+Math.cos(t*0.9+s.userData.phase)*0.06;
      });
      if(phase==="spin"){
        cardGroup.rotation.y+=0.015;
        cardGroup.rotation.z=0.15+Math.sin(t*0.5)*0.08;
        cardGroup.position.y=0.3+Math.sin(t*0.8)*0.1;
        if(t>5) phase="layflat";
      }
      if(phase==="layflat"){
        flatT+=0.02;
        cardGroup.rotation.x+=((-Math.PI/2+0.08)-cardGroup.rotation.x)*0.05;
        cardGroup.rotation.y+=(0-cardGroup.rotation.y)*0.05;
        cardGroup.rotation.z+=(0-cardGroup.rotation.z)*0.05;
        cardGroup.position.y+=(-0.2-cardGroup.position.y)*0.04;
        if(flatT>2.5&&!transformed){
          transformed=true;
          card.material.color.setHex(0x003322);
          cardEdge.material.color.setHex(0x004433);
          strip.material.color.setHex(0x002211);
          chip.material.color.setHex(0x00ff88);
          logo1.material.color.setHex(0x00ffcc);
          logo2.material.color.setHex(0x00ffcc);
          topLight.color.setHex(0x0044ff);
          fillLight.color.setHex(0x00ff88);
          phase="show";
          setTimeout(()=>setShowButtons(true), 400);
        }
      }
      if(phase==="show"){
        cardGroup.rotation.y+=0.003;
        cardGroup.position.y+=(-0.8-cardGroup.position.y)*0.02;
      }
      topRing.rotation.y+=0.01;
      renderer.render(scene, camera);
    };
    animate();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success("Welcome back!");
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    } finally { setLoading(false); }
  };

  return (
    <div style={{minHeight:"100vh",background:"#080808",position:"relative",overflow:"hidden",fontFamily:"'Plus Jakarta Sans',sans-serif"}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600&family=Syne:wght@600;700&display=swap');`}</style>
      <canvas ref={canvasRef} style={{position:"absolute",top:0,left:0,width:"100%",height:"100%"}}/>

      <div style={{position:"absolute",top:"28px",left:"50%",transform:"translateX(-50%)",fontFamily:"'Syne',sans-serif",fontSize:"26px",fontWeight:"700",background:"linear-gradient(90deg,#0077ff,#00ffcc)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",zIndex:10}}>FinTrack</div>

      <div style={{position:"absolute",bottom:"48px",left:0,right:0,zIndex:10,padding:"0 40px",transform:showButtons&&!panel?"translateY(0)":"translateY(150%)",transition:"transform 1.4s cubic-bezier(0.16,1,0.3,1)"}}>
        <h1 style={{fontFamily:"'Syne',sans-serif",fontSize:"32px",fontWeight:"800",color:"#fff",textAlign:"center",marginBottom:"6px"}}>Learn to save <span style={{background:"linear-gradient(90deg,#0077ff,#00ffcc)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>your money</span></h1>
        <p style={{color:"rgba(255,255,255,0.4)",textAlign:"center",fontSize:"13px",marginBottom:"24px"}}>Track expenses, set budgets, take control</p>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"12px",maxWidth:"380px",margin:"0 auto"}}>
          <button onClick={()=>setPanel("login")} style={{padding:"14px",borderRadius:"14px",background:"linear-gradient(135deg,#0077ff,#00c6ff)",color:"#fff",border:"none",fontSize:"15px",fontWeight:"700",cursor:"pointer",boxShadow:"0 4px 0 #005acc",fontFamily:"'Syne',sans-serif"}}>Sign in</button>
          <button onClick={()=>setPanel("register")} style={{padding:"14px",borderRadius:"14px",background:"rgba(255,255,255,0.08)",color:"#fff",border:"1.5px solid rgba(255,255,255,0.2)",fontSize:"15px",fontWeight:"700",cursor:"pointer",fontFamily:"'Syne',sans-serif"}}>Register</button>
        </div>
      </div>

      <div style={{position:"absolute",top:"50%",right:panel?"32px":"-420px",transform:"translateY(-50%)",width:"360px",background:"rgba(10,10,20,0.92)",backdropFilter:"blur(24px)",borderRadius:"24px",border:"1px solid rgba(255,255,255,0.08)",padding:"32px",zIndex:20,transition:"right 0.6s cubic-bezier(0.16,1,0.3,1)",boxShadow:"0 24px 60px rgba(0,0,0,0.6)"}}>
        <button onClick={()=>setPanel(null)} style={{position:"absolute",top:"16px",right:"16px",background:"rgba(255,255,255,0.08)",border:"none",color:"rgba(255,255,255,0.6)",width:"28px",height:"28px",borderRadius:"50%",cursor:"pointer",fontSize:"16px",display:"flex",alignItems:"center",justifyContent:"center"}}>×</button>

        {panel === "login" && (
          <>
            <h2 style={{fontFamily:"'Syne',sans-serif",fontSize:"22px",color:"#fff",marginBottom:"6px",fontWeight:"700"}}>Welcome back!</h2>
            <p style={{color:"rgba(255,255,255,0.35)",fontSize:"13px",marginBottom:"24px"}}>Sign in to your account</p>
            <form onSubmit={handleSubmit} style={{display:"flex",flexDirection:"column",gap:"12px"}}>
              <input style={{padding:"12px 14px",borderRadius:"12px",border:"1.5px solid rgba(255,255,255,0.1)",background:"rgba(255,255,255,0.05)",color:"#fff",fontSize:"14px",outline:"none",fontFamily:"'Plus Jakarta Sans',sans-serif"}} type="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} required/>
              <input style={{padding:"12px 14px",borderRadius:"12px",border:"1.5px solid rgba(255,255,255,0.1)",background:"rgba(255,255,255,0.05)",color:"#fff",fontSize:"14px",outline:"none",fontFamily:"'Plus Jakarta Sans',sans-serif"}} type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} required/>
              <button style={{padding:"13px",borderRadius:"12px",background:"linear-gradient(135deg,#0077ff,#00c6ff)",color:"white",border:"none",fontSize:"15px",cursor:"pointer",fontWeight:"700",fontFamily:"'Syne',sans-serif",boxShadow:"0 4px 0 #005acc",marginTop:"4px"}} type="submit" disabled={loading}>{loading?"Signing in...":"Sign in"}</button>
            </form>
            <p style={{textAlign:"center",marginTop:"16px",color:"rgba(255,255,255,0.25)",fontSize:"12px"}}>Demo: alice@fintrack.com / password123</p>
            <p style={{textAlign:"center",marginTop:"10px",color:"rgba(255,255,255,0.35)",fontSize:"13px"}}>No account? <span onClick={()=>setPanel("register")} style={{color:"#0077ff",cursor:"pointer",fontWeight:"600"}}>Register</span></p>
          </>
        )}

        {panel === "register" && (
          <>
            <h2 style={{fontFamily:"'Syne',sans-serif",fontSize:"22px",color:"#fff",marginBottom:"6px",fontWeight:"700"}}>Create account</h2>
            <p style={{color:"rgba(255,255,255,0.35)",fontSize:"13px",marginBottom:"24px"}}>Join FinTrack today</p>
            <div style={{display:"flex",flexDirection:"column",gap:"12px"}}>
              <input style={{padding:"12px 14px",borderRadius:"12px",border:"1.5px solid rgba(255,255,255,0.1)",background:"rgba(255,255,255,0.05)",color:"#fff",fontSize:"14px",outline:"none",fontFamily:"'Plus Jakarta Sans',sans-serif"}} type="text" placeholder="Full name"/>
              <input style={{padding:"12px 14px",borderRadius:"12px",border:"1.5px solid rgba(255,255,255,0.1)",background:"rgba(255,255,255,0.05)",color:"#fff",fontSize:"14px",outline:"none",fontFamily:"'Plus Jakarta Sans',sans-serif"}} type="email" placeholder="Email"/>
              <input style={{padding:"12px 14px",borderRadius:"12px",border:"1.5px solid rgba(255,255,255,0.1)",background:"rgba(255,255,255,0.05)",color:"#fff",fontSize:"14px",outline:"none",fontFamily:"'Plus Jakarta Sans',sans-serif"}} type="password" placeholder="Password"/>
              <Link to="/register" style={{padding:"13px",borderRadius:"12px",background:"linear-gradient(135deg,#00bb88,#00ffcc)",color:"#003322",border:"none",fontSize:"15px",cursor:"pointer",fontWeight:"700",fontFamily:"'Syne',sans-serif",textAlign:"center",textDecoration:"none",marginTop:"4px",display:"block"}}>Create account</Link>
            </div>
            <p style={{textAlign:"center",marginTop:"14px",color:"rgba(255,255,255,0.35)",fontSize:"13px"}}>Have an account? <span onClick={()=>setPanel("login")} style={{color:"#0077ff",cursor:"pointer",fontWeight:"600"}}>Sign in</span></p>
          </>
        )}
      </div>
    </div>
  );
};

export default Login;
