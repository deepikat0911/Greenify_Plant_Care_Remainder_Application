import React, { useEffect, useMemo, useState } from "react";
import { Leaf, LayoutDashboard, Sprout, CalendarDays, Plus, Search, Bell, LogOut, Droplets, Sun, MoreHorizontal, Check, Trash2, X, Menu, ArrowUpRight, Flower2 } from "lucide-react";

const API = "/api";
const today = new Date().toISOString().slice(0,10);
const prettyDate = (d) => d ? new Date(`${d}T00:00:00`).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}) : "—";
const tokenKey = "greenify_token";
const plantEmoji = ["🌼","🌿","🌱","🌵","🌸","🍃"];
const authHeaders = () => ({ "Content-Type":"application/json", Authorization:`Bearer ${localStorage.getItem(tokenKey)}` });

function App() {
  const [token,setToken] = useState(localStorage.getItem(tokenKey));
  const [user,setUser] = useState(JSON.parse(localStorage.getItem("greenify_user") || "null"));
  const [plants,setPlants] = useState([]);
  const [reminders,setReminders] = useState([]);
  const [page,setPage] = useState("Overview");
  const [query,setQuery] = useState("");
  const [modal,setModal] = useState("");
  const [editing,setEditing] = useState(null);
  const [busy,setBusy] = useState(false);
  const [toast,setToast] = useState("");
  const [mobileNav,setMobileNav] = useState(false);
  const [authMode,setAuthMode] = useState("login");

  const notify = (msg) => { setToast(msg); setTimeout(()=>setToast(""),2800); };
  const request = async (path, options={}) => {
    const res = await fetch(`${API}${path}`, { ...options, headers:{...authHeaders(),...(options.headers||{})} });
    const data = await res.json().catch(()=>({}));
    if (!res.ok) throw new Error(data.message || "Request failed");
    return data;
  };
  const load = async () => {
    try {
      const [p,r] = await Promise.all([request("/plants"),request("/reminders")]);
      setPlants(p); setReminders(r);
    } catch(e) { if (e.message.toLowerCase().includes("session") || e.message.includes("sign in")) logout(); else notify(e.message); }
  };
  useEffect(()=>{ if(token) load(); },[token]);
  const logout = () => { localStorage.removeItem(tokenKey); localStorage.removeItem("greenify_user"); setToken(null); setUser(null); setPlants([]); setReminders([]); };
  const upcoming = reminders.filter(r=>!r.is_done);
  const dueToday = upcoming.filter(r=>String(r.due_date).slice(0,10)<=today);
  const filteredPlants = useMemo(()=>plants.filter(p=>`${p.name} ${p.species} ${p.location}`.toLowerCase().includes(query.toLowerCase())),[plants,query]);
  const savePlant = async (form) => {
    setBusy(true);
    try {
      if(editing) await request(`/plants/${editing.id}`,{method:"PATCH",body:JSON.stringify(form)});
      else await request("/plants",{method:"POST",body:JSON.stringify(form)});
      setModal(""); setEditing(null); await load(); notify(editing?"Plant updated":"Plant added to your garden");
    } catch(e){notify(e.message);} finally{setBusy(false);}
  };
  const deletePlant = async (id) => { if(!confirm("Delete this plant and its reminders?")) return; try{await request(`/plants/${id}`,{method:"DELETE"});await load();notify("Plant removed");}catch(e){notify(e.message);} };
  const completeReminder = async (id) => { try{await request(`/reminders/${id}/complete`,{method:"PATCH"});await load();notify("Care task updated");}catch(e){notify(e.message);} };
  const addReminder = async (form) => { try{await request("/reminders",{method:"POST",body:JSON.stringify(form)});setModal("");await load();notify("Reminder scheduled");}catch(e){notify(e.message);} };

  if(!token) return <AuthScreen mode={authMode} setMode={setAuthMode} onSuccess={(data)=>{localStorage.setItem(tokenKey,data.token);localStorage.setItem("greenify_user",JSON.stringify(data.user));setToken(data.token);setUser(data.user);}} />;
  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav?"open":""}`}>
      <div className="brand"><span className="brand-icon"><Leaf size={21}/></span><span>greenify<span className="brand-dot">.</span></span></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav>{[{name:"Overview",icon:LayoutDashboard},{name:"My Plants",icon:Sprout},{name:"Reminders",icon:CalendarDays}].map(({name,icon:Icon})=><button key={name} className={`nav-link ${page===name?"active":""}`} onClick={()=>{setPage(name);setMobileNav(false)}}><Icon size={18}/>{name}{name==="Reminders"&&dueToday.length>0&&<span className="nav-count">{dueToday.length}</span>}</button>)}</nav>
      <div className="sidebar-tip"><div className="tip-icon"><Sun size={18}/></div><strong>A little care goes a long way.</strong><p>Small daily habits help your plants thrive.</p></div>
      <div className="profile"><div className="avatar">{user?.name?.[0]?.toUpperCase()||"G"}</div><div className="profile-info"><strong>{user?.name||"Plant lover"}</strong><span>Plant parent</span></div><button className="icon-button" title="Sign out" onClick={logout}><LogOut size={17}/></button></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><button className="icon-button mobile-menu" onClick={()=>setMobileNav(!mobileNav)}><Menu/></button><div className="breadcrumb">Workspace <span>/</span> <b>{page}</b></div><div className="top-actions"><div className="date-label"><CalendarDays size={15}/>{new Date().toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short"})}</div><button className="notification-button" onClick={()=>setPage("Reminders")}><Bell size={18}/>{dueToday.length>0&&<i/>}</button></div></header>
      <div className="content">
        {page==="Overview"&&<><div className="welcome-row"><div><div className="eyebrow">YOUR LITTLE GREEN CORNER</div><h1>Good {new Date().getHours()<12?"morning":new Date().getHours()<17?"afternoon":"evening"}, {user?.name?.split(" ")[0]||"there"} <span>✦</span></h1><p className="subheading">A happy plant starts with a little attention.</p></div><button className="primary-button" onClick={()=>{setEditing(null);setModal("plant")}}><Plus size={17}/> Add a plant</button></div>
          <section className="hero-banner"><div className="hero-copy"><span className="hero-tag"><Leaf size={13}/> GROW AT YOUR OWN PACE</span><h2>Make room for<br/>a little more green.</h2><p>Keep your plants healthy, your routine simple, and your space full of life.</p><button className="hero-button" onClick={()=>setPage("My Plants")}>Explore my garden <ArrowUpRight size={16}/></button></div><div className="hero-art"><div className="sun-disc"/><div className="plant-illustration"><span>🌿</span><span>🪴</span><span>🌱</span></div><div className="art-caption">GROW SOMETHING GOOD</div></div></section>
          <div className="stats-grid"><Stat icon={Sprout} label="Total plants" value={plants.length} note="In your garden"/><Stat icon={CalendarDays} label="Upcoming care" value={upcoming.length} note="Tasks to stay on top of"/><Stat icon={Droplets} label="Due today" value={dueToday.length} note={dueToday.length?"Your plants need you":"All caught up for today"} accent/></div>
          <section className="section-block"><div className="section-heading"><div><h2>Your plants</h2><p>A quick look at your growing collection.</p></div><button className="text-button" onClick={()=>setPage("My Plants")}>View all <ArrowUpRight size={15}/></button></div>{plants.length===0?<EmptyState title="Your garden is waiting" text="Add your first plant and start building a care routine." action={()=>setModal("plant")}/>:<div className="plant-grid">{plants.slice(0,3).map((p,i)=><PlantCard key={p.id} plant={p} index={i} onEdit={()=>{setEditing(p);setModal("plant")}} onDelete={()=>deletePlant(p.id)}/>)}</div>}</section>
          <section className="section-block reminder-preview"><div className="section-heading"><div><h2>Next on your care list</h2><p>Stay in tune with what your plants need.</p></div><button className="text-button" onClick={()=>setPage("Reminders")}>All reminders <ArrowUpRight size={15}/></button></div><ReminderList reminders={upcoming.slice(0,3)} onComplete={completeReminder} plants={plants}/></section>
        </>}
        {page==="My Plants"&&<><div className="page-heading"><div><div className="eyebrow">YOUR COLLECTION</div><h1>My plants <span className="count-pill">{plants.length}</span></h1><p className="subheading">Every leaf has a story. Keep yours growing.</p></div><button className="primary-button" onClick={()=>{setEditing(null);setModal("plant")}}><Plus size={17}/> Add a plant</button></div><div className="toolbar"><div className="search-box"><Search size={17}/><input placeholder="Search plants..." value={query} onChange={e=>setQuery(e.target.value)}/></div><span className="result-count">{filteredPlants.length} plants</span></div>{filteredPlants.length?<div className="plant-grid full-grid">{filteredPlants.map((p,i)=><PlantCard key={p.id} plant={p} index={i} onEdit={()=>{setEditing(p);setModal("plant")}} onDelete={()=>deletePlant(p.id)}/>)}</div>:<EmptyState title={query?"No plants found":"Your garden is empty"} text={query?"Try another search term.":"Add a plant to start your collection."} action={()=>{setQuery("");setModal("plant")}}/>}</>}
        {page==="Reminders"&&<><div className="page-heading"><div><div className="eyebrow">CARE ROUTINE</div><h1>Reminders <span className="count-pill">{upcoming.length}</span></h1><p className="subheading">A gentle nudge to help your plants flourish.</p></div><button className="primary-button" onClick={()=>setModal("reminder")}><Plus size={17}/> Add reminder</button></div><div className="reminder-summary"><div><span>Due today / overdue</span><strong>{dueToday.length}</strong></div><div><span>Coming up</span><strong>{upcoming.length-dueToday.length}</strong></div><div><span>Completed</span><strong>{reminders.filter(r=>r.is_done).length}</strong></div></div><div className="section-heading list-title"><div><h2>All care tasks</h2><p>Tick off each task as you go.</p></div></div><ReminderList reminders={reminders} onComplete={completeReminder} plants={plants} showDone/></>}
      </div>
      <footer className="footer">Made with care <span>✿</span> for everything that grows.</footer>
    </main>
    {modal==="plant"&&<PlantModal plant={editing} onClose={()=>{setModal("");setEditing(null)}} onSave={savePlant} busy={busy}/>}
    {modal==="reminder"&&<ReminderModal plants={plants} onClose={()=>setModal("")} onSave={addReminder}/>}
    {toast&&<div className="toast"><Check size={16}/>{toast}</div>}
  </div>;
}

function AuthScreen({mode,setMode,onSuccess}) {
 const [form,setForm]=useState({name:"",email:"",password:""});const [error,setError]=useState("");const [busy,setBusy]=useState(false);
 const submit=async(e)=>{e.preventDefault();setBusy(true);setError("");try{const r=await fetch(`${API}/auth/${mode}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(form)});const d=await r.json();if(!r.ok)throw new Error(d.message||"Unable to continue");onSuccess(d);}catch(e){setError(e.message);}finally{setBusy(false);}};
 return <div className="auth-screen"><div className="auth-left"><div className="brand"><span className="brand-icon"><Leaf size={21}/></span><span>greenify<span className="brand-dot">.</span></span></div><div className="auth-message"><span className="hero-tag"><Leaf size={13}/> A CALMER WAY TO CARE</span><h1>Let your space<br/>grow a little.</h1><p>Thoughtful reminders. Happier plants. A greener everyday.</p><div className="auth-plant-art">🌿 🌴 🌱</div></div><span className="auth-foot">GROW SOMETHING GOOD · EVERY DAY</span></div><div className="auth-right"><div className="auth-card"><div className="eyebrow">WELCOME TO GREENIFY</div><h2>{mode==="login"?"Welcome back":"Create your account"}</h2><p>{mode==="login"?"Your plants have been waiting for you.":"Start a little garden of your own."}</p><form onSubmit={submit}>{mode==="register"&&<label>Your name<input required placeholder="e.g. Alex Green" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>}<label>Email address<input type="email" required placeholder="you@example.com" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label><label>Password<input type="password" minLength="8" required placeholder="At least 8 characters" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></label>{error&&<div className="form-error">{error}</div>}<button className="primary-button auth-submit" disabled={busy}>{busy?"Please wait...":mode==="login"?"Sign in":"Create account"}</button></form><div className="auth-switch">{mode==="login"?"New to Greenify?":"Already have an account?"} <button onClick={()=>{setMode(mode==="login"?"register":"login");setError("")}}>{mode==="login"?"Create an account":"Sign in"}</button></div><div className="secure-note"><Leaf size={14}/> Your garden data stays connected to your account.</div></div></div></div>;
}
function Stat({icon:Icon,label,value,note,accent}){return <div className={`stat-card ${accent?"stat-accent":""}`}><div className="stat-top"><span>{label}</span><span className="stat-icon"><Icon size={18}/></span></div><strong>{value}</strong><p>{note}</p></div>}
function PlantCard({plant,index,onEdit,onDelete}){const [menu,setMenu]=useState(false);const emojis=plantEmoji;return <article className="plant-card"><div className={`plant-cover cover-${index%4}`}><span className="plant-emoji">{emojis[index%emojis.length]}</span><button className="card-menu" onClick={()=>setMenu(!menu)}><MoreHorizontal size={19}/></button>{menu&&<div className="dropdown"><button onClick={()=>{setMenu(false);onEdit()}}>Edit plant</button><button className="danger" onClick={()=>{setMenu(false);onDelete()}}>Delete plant</button></div>}<span className="cover-label">{plant.location||"MY GARDEN"}</span></div><div className="plant-details"><div><h3>{plant.name}</h3><p>{plant.species||"Green companion"}</p></div><div className="plant-meta"><span><Droplets size={14}/> Every {plant.watering_interval} days</span><span>Last watered {prettyDate(plant.last_watered)}</span></div><div className="plant-card-bottom"><span className="health-dot"/> <span>Growing with care</span><button onClick={onEdit}>Details <ArrowUpRight size={14}/></button></div></div></article>}
function ReminderList({reminders,onComplete,plants,showDone=false}){if(!reminders.length)return <div className="empty-inline"><span>🌱</span><div><strong>Nothing on the list just yet</strong><p>Your care tasks will show up here.</p></div></div>;return <div className="reminder-list">{reminders.map(r=><div className={`reminder-row ${r.is_done?"is-done":""}`} key={r.id}><button className="task-check" onClick={()=>onComplete(r.id)}>{r.is_done&&<Check size={14}/>}</button><div className="task-icon">{r.reminder_type==="Watering"?"💧":r.reminder_type==="Fertilizing"?"🌼":"✂️"}</div><div className="task-main"><strong>{r.reminder_type} · {r.plant_name||plants.find(p=>p.id===r.plant_id)?.name||"Plant"}</strong><span>{r.notes||"Keep your plant happy and healthy"}</span></div><span className={`task-date ${String(r.due_date).slice(0,10)<=today&&!r.is_done?"overdue":""}`}>{r.is_done?"Completed":prettyDate(r.due_date)}</span></div>)}</div>}
function EmptyState({title,text,action}){return <div className="empty-state"><div className="empty-illustration">🪴</div><h3>{title}</h3><p>{text}</p><button className="primary-button" onClick={action}><Plus size={16}/> Add a plant</button></div>}
function PlantModal({plant,onClose,onSave,busy}){const [form,setForm]=useState({name:plant?.name||"",species:plant?.species||"",location:plant?.location||"Living room",watering_interval:plant?.watering_interval||7,last_watered:plant?.last_watered?.slice(0,10)||today,notes:plant?.notes||""});const update=(k,v)=>setForm({...form,[k]:v});return <Modal title={plant?"Edit plant":"Add a new plant"} subtitle="Tell us a little about your leafy friend." onClose={onClose}><form onSubmit={e=>{e.preventDefault();onSave(form)}} className="modal-form"><label>Plant name *<input required placeholder="e.g. Monstera" value={form.name} onChange={e=>update("name",e.target.value)}/></label><div className="form-two"><label>Species<input placeholder="e.g. Monstera deliciosa" value={form.species} onChange={e=>update("species",e.target.value)}/></label><label>Location<input placeholder="e.g. Balcony" value={form.location} onChange={e=>update("location",e.target.value)}/></label></div><div className="form-two"><label>Water every (days)<input type="number" min="1" max="90" required value={form.watering_interval} onChange={e=>update("watering_interval",e.target.value)}/></label><label>Last watered<input type="date" value={form.last_watered} onChange={e=>update("last_watered",e.target.value)}/></label></div><label>Care notes<textarea rows="3" placeholder="Light, soil, special care..." value={form.notes} onChange={e=>update("notes",e.target.value)}/></label><div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button" disabled={busy}>{busy?"Saving...":plant?"Save changes":"Add to my garden"}</button></div></form></Modal>}
function ReminderModal({plants,onClose,onSave}){const [form,setForm]=useState({plant_id:plants[0]?.id||"",reminder_type:"Watering",due_date:today,notes:""});return <Modal title="Schedule a reminder" subtitle="A little nudge at just the right time." onClose={onClose}><form className="modal-form" onSubmit={e=>{e.preventDefault();onSave(form)}}><label>Choose a plant<select required value={form.plant_id} onChange={e=>setForm({...form,plant_id:e.target.value})}>{plants.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><div className="form-two"><label>Care type<select value={form.reminder_type} onChange={e=>setForm({...form,reminder_type:e.target.value})}><option>Watering</option><option>Fertilizing</option><option>Pruning</option><option>Repotting</option><option>Other</option></select></label><label>Due date<input type="date" required value={form.due_date} onChange={e=>setForm({...form,due_date:e.target.value})}/></label></div><label>Note (optional)<textarea rows="2" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} placeholder="Any details to remember?"/></label><div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button" disabled={!plants.length}>Create reminder</button></div></form>{!plants.length&&<p className="form-error">Add a plant before creating a reminder.</p>}</Modal>}
function Modal({title,subtitle,onClose,children}){return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><div className="modal"><div className="modal-header"><div><h2>{title}</h2><p>{subtitle}</p></div><button className="icon-button" onClick={onClose}><X size={19}/></button></div>{children}</div></div>}
export default App;
