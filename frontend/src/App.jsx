import { useState } from 'react';
import { ArrowLeft, ArrowUpRight, BriefcaseBusiness, GraduationCap, Sparkles, Target, TrendingUp, UserRound, CheckCircle2 } from 'lucide-react';
const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const paths=[{type:'student',title:'I’m a student',detail:'Build skills, land internships and get placement-ready.',icon:GraduationCap,tag:'Start strong'},{type:'professional',title:'I’m a professional',detail:'Grow your career, switch roles and reach your next milestone.',icon:BriefcaseBusiness,tag:'Level up'}];
const features=[{icon:Target,title:'A plan that fits you',text:'Get a clear roadmap shaped around your goals and experience.'},{icon:TrendingUp,title:'See your progress',text:'Understand your strengths and the skills to work on next.'},{icon:Sparkles,title:'AI-powered guidance',text:'Get practical support for resumes, interviews and career decisions.'}];
const splitList=value=>value.split(',').map(item=>item.trim()).filter(Boolean);
export default function App(){
  const [screen,setScreen]=useState('home');
  const [userType,setUserType]=useState('student');
  const [mode,setMode]=useState('register');
  const [form,setForm]=useState({name:'',email:'',password:''});
  const [profile,setProfile]=useState({headline:'',institution:'',degree:'',fieldOfStudy:'',semester:'',currentPosition:'',yearsExperience:'0',skills:'',projects:'',targetRole:'',careerGoal:''});
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [success,setSuccess]=useState('');
  const [account,setAccount]=useState(null);
  const choose=type=>{setUserType(type);setMode('register');setError('');setScreen('auth')};
  const submit=async event=>{
    event.preventDefault();setBusy(true);setError('');
    try{
      const response=await fetch(`${API}/auth/${mode}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...form,userType})});
      const data=await response.json();
      if(!response.ok)throw new Error(data.error||'Something went wrong.');
      localStorage.setItem('careercoach_token',data.token);
      setAccount(data.user);setUserType(data.user.userType||userType);setScreen('account');
    }catch(e){setError(e.message||'Unable to connect. Please try again.')}finally{setBusy(false)}
  };
  const saveProfile=async event=>{
    event.preventDefault();setBusy(true);setError('');setSuccess('');
    const education=userType==='student'?[{institution:profile.institution.trim(),degree:profile.degree.trim(),fieldOfStudy:profile.fieldOfStudy.trim(),semester:profile.semester.trim()}]:[];
    const experience=userType==='professional'&&profile.currentPosition.trim()?[{position:profile.currentPosition.trim(),years:profile.yearsExperience}]:[];
    try{
      const response=await fetch(`${API}/users/profile`,{method:'PUT',headers:{'Content-Type':'application/json',Authorization:`Bearer ${localStorage.getItem('careercoach_token')}`},body:JSON.stringify({headline:profile.headline,currentPosition:profile.currentPosition,yearsExperience:Number(profile.yearsExperience),education,experience,skills:splitList(profile.skills),projects:splitList(profile.projects),targetRole:profile.targetRole,careerGoal:profile.careerGoal})});
      const data=await response.json();
      if(!response.ok)throw new Error(data.error||'Could not save your profile.');
      setSuccess(data.message||'Profile saved successfully.');setScreen('complete');
    }catch(e){setError(e.message||'Unable to connect. Please try again.')}finally{setBusy(false)}
  };
  const signOut=()=>{localStorage.removeItem('careercoach_token');setAccount(null);setProfile({headline:'',institution:'',degree:'',fieldOfStudy:'',semester:'',currentPosition:'',yearsExperience:'0',skills:'',projects:'',targetRole:'',careerGoal:''});setScreen('home')};
  const field=(label,key,placeholder,required=false,type='text')=><label>{label}<input type={type} required={required} value={profile[key]} onChange={e=>setProfile({...profile,[key]:e.target.value})} placeholder={placeholder}/></label>;
  return <main className="page">
    <nav className="nav"><a className="brand" href="/" onClick={e=>{e.preventDefault();setScreen('home')}}><span className="brand-mark"><Sparkles size={18}/></span>careercoach</a><span className="nav-note">Your next chapter starts here</span></nav>
    {screen==='home'&&<><section className="hero"><div className="eyebrow"><span className="pulse"/> CAREER GROWTH, REIMAGINED</div><h1>Your ambition.<br/><span>Your next move.</span></h1><p className="hero-copy">A smarter way to build a career you’re excited about. Get guidance that grows with you — from your first internship to your next big leap.</p><div className="choice-label">FIRST, WHERE ARE YOU IN YOUR JOURNEY?</div><div className="paths">{paths.map(({type,title,detail,icon:Icon,tag})=><button className="path-card" key={type} onClick={()=>choose(type)}><div className="path-top"><span className="path-icon"><Icon size={22}/></span><span className="path-tag">{tag}</span></div><h2>{title}</h2><p>{detail}</p><span className="path-link">Explore your path <ArrowUpRight size={16}/></span></button>)}</div><div className="below-note">Your journey, your pace. One step at a time.</div></section><section className="features">{features.map(({icon:Icon,title,text})=><article className="feature" key={title}><Icon size={20}/><h3>{title}</h3><p>{text}</p></article>)}</section></>}
    {screen==='auth'&&<section className="auth-wrap"><button className="back-link" onClick={()=>setScreen('home')}><ArrowLeft size={15}/> Back</button><div className="auth-card"><div className="auth-icon">{userType==='student'?<GraduationCap size={23}/>:<BriefcaseBusiness size={23}/>}</div><div className="auth-kicker">{userType==='student'?'STUDENT ACCOUNT':'PROFESSIONAL ACCOUNT'}</div><h1>{mode==='register'?'Create your account':'Welcome back'}</h1><p className="auth-sub">{mode==='register'?'Start building a career path that feels like yours.':'Sign in to continue your career journey.'}</p><form onSubmit={submit}>{mode==='register'&&<label>Full name<input autoComplete="name" required maxLength="120" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Your name"/></label>}<label>Email address<input type="email" autoComplete="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com"/></label><label>Password<input type="password" autoComplete={mode==='register'?'new-password':'current-password'} minLength="8" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="At least 8 characters"/></label>{error&&<div className="form-error" role="alert">{error}</div>}<button className="submit-btn" disabled={busy}>{busy?'Please wait…':mode==='register'?'Create account':'Sign in'} <ArrowUpRight size={16}/></button></form><p className="switch-mode">{mode==='register'?'Already have an account?':'New to CareerCoach?'} <button onClick={()=>{setMode(mode==='register'?'login':'register');setError('')}}>{mode==='register'?'Sign in':'Create an account'}</button></p></div></section>}
    {screen==='account'&&<section className="auth-wrap"><div className="auth-card account-card"><div className="auth-icon"><UserRound size={23}/></div><div className="auth-kicker">ACCOUNT {mode==='register'?'CREATED':'READY'}</div><h1>You’re in, {account?.name?.split(' ')[0]}.</h1><p className="auth-sub">Your {account?.userType||userType} account is ready. Let’s add a few details so CareerCoach can shape your next steps around you.</p><button className="submit-btn" onClick={()=>{setError('');setScreen('profile')}}>Set up my career profile <ArrowUpRight size={16}/></button><button className="text-btn" onClick={signOut}>Sign out</button></div></section>}
    {screen==='profile'&&<section className="auth-wrap profile-wrap"><button className="back-link" onClick={()=>setScreen('account')}><ArrowLeft size={15}/> Back</button><div className="auth-card"><div className="auth-icon">{userType==='student'?<GraduationCap size={23}/>:<BriefcaseBusiness size={23}/>}</div><div className="auth-kicker">YOUR CAREER PROFILE · {userType.toUpperCase()}</div><h1>Let’s get to know you.</h1><p className="auth-sub">A little context helps us make your career guidance more relevant. You can update these details later.</p><form onSubmit={saveProfile}>
      {userType==='student'?<>{field('College / institution','institution','Your college or university') }<div className="form-grid">{field('Degree','degree','e.g. B.Tech',true)}{field('Branch / field of study','fieldOfStudy','e.g. Computer Science',true)}{field('Current semester / year','semester','e.g. Semester 3')}</div>{field('Projects','projects','Add project names, separated by commas')}</>:<>{field('Current job title','currentPosition','e.g. Software Engineer',true)}<div className="form-grid">{field('Years of experience','yearsExperience','0',true,'number')}{field('Professional headline','headline','e.g. Frontend Developer')}</div></>}
      {field('Skills','skills','e.g. Python, SQL, React, Communication',true)}{field('Target role','targetRole','What role are you working towards?',true)}<label>Career goal<textarea required rows="3" maxLength="1000" value={profile.careerGoal} onChange={e=>setProfile({...profile,careerGoal:e.target.value})} placeholder="Tell us what you want to achieve next…"/></label>{error&&<div className="form-error" role="alert">{error}</div>}<button className="submit-btn" disabled={busy}>{busy?'Saving profile…':'Save my profile'} <ArrowUpRight size={16}/></button></form></div></section>}
    {screen==='complete'&&<section className="auth-wrap"><div className="auth-card account-card"><div className="auth-icon success-icon"><CheckCircle2 size={23}/></div><div className="auth-kicker">PROFILE SAVED</div><h1>You’re ready for what’s next.</h1><p className="auth-sub">{success} Your CareerCoach profile is now set up. Next, we’ll use it to build your personalized career dashboard.</p><button className="submit-btn" onClick={()=>setScreen('profile')}>Edit profile</button><button className="text-btn" onClick={signOut}>Sign out</button></div></section>}
    <footer>© {new Date().getFullYear()} CareerCoach <span>Made for what’s next.</span></footer>
  </main>
}
