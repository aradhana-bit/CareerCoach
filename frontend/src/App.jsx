import React, { useEffect, useState } from 'react';
import CareerToolkit from './CareerToolkit';
import { ArrowLeft, ArrowUpRight, BriefcaseBusiness, GraduationCap, Sparkles, Target, TrendingUp, UserRound, CheckCircle2, LogOut, BookOpen, Compass, FileText, Code2, PencilLine, Eye, EyeOff } from 'lucide-react';
const API = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
const paths=[{type:'student',title:'I’m a student',detail:'Build skills, land internships and get placement-ready.',icon:GraduationCap,tag:'Start strong'},{type:'professional',title:'I’m a professional',detail:'Grow your career, switch roles and reach your next milestone.',icon:BriefcaseBusiness,tag:'Level up'}];
const features=[{icon:Target,title:'A plan that fits you',text:'Get a clear roadmap shaped around your goals and experience.'},{icon:TrendingUp,title:'See your progress',text:'Understand your strengths and the skills to work on next.'},{icon:Sparkles,title:'AI-powered guidance',text:'Get practical support for resumes, interviews and career decisions.'}];
const splitList=value=>value.split(',').map(item=>item.trim()).filter(Boolean);
export default function App(){
  const [screen,setScreen]=useState('home');
  const [checkingSession,setCheckingSession]=useState(true);
  const [userType,setUserType]=useState('student');
  const [mode,setMode]=useState('register');
  const [form,setForm]=useState({name:'',email:'',password:''});
  const [profile,setProfile]=useState({headline:'',institution:'',degree:'',fieldOfStudy:'',semester:'',currentPosition:'',yearsExperience:'0',skills:'',projects:'',targetRole:'',careerGoal:''});
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [success,setSuccess]=useState('');
  const [account,setAccount]=useState(null);
  const [roadmap,setRoadmap]=useState(null);
  const [roadmapBusy,setRoadmapBusy]=useState(false);
  const [roadmapError,setRoadmapError]=useState('');
  const [showPassword,setShowPassword]=useState(false);
  const [confirmPassword,setConfirmPassword]=useState('');
  const loadDashboard=async token=>{
    const response=await fetch(API+'/users/me',{headers:{Authorization:'Bearer '+token}});
    const data=await response.json();
    if(!response.ok)throw new Error(data.error||'Could not load your dashboard.');
    setAccount(data.user);setUserType(data.user.userType||'student');
    const roadmapResponse=await fetch(API+'/roadmaps/latest',{headers:{Authorization:'Bearer '+token}});
    if(roadmapResponse.ok){const roadmapData=await roadmapResponse.json();setRoadmap(roadmapData.roadmap);}
    setScreen('dashboard');
  };
  useEffect(()=>{
    const token=localStorage.getItem('careercoach_token');
    if(!token){setCheckingSession(false);return;}
    loadDashboard(token).catch(()=>{localStorage.removeItem('careercoach_token');setAccount(null);}).finally(()=>setCheckingSession(false));
  },[]);
  const generateRoadmap=async()=>{
    setRoadmapBusy(true);setRoadmapError('');
    try{const response=await fetch(API+'/roadmaps/generate',{method:'POST',headers:{Authorization:'Bearer '+localStorage.getItem('careercoach_token')}});const data=await response.json();if(!response.ok)throw new Error(data.error||'Could not generate your roadmap.');setRoadmap(data.roadmap);}
    catch(e){setRoadmapError(e.message||'Unable to generate your roadmap. Please try again.');}
    finally{setRoadmapBusy(false);}
  };
  const editProfile=()=>{
    const p=account?.profile||{};const education=p.education?.[0]||{};
    setProfile({headline:p.headline||'',institution:education.institution||'',degree:education.degree||'',fieldOfStudy:education.fieldOfStudy||'',semester:education.semester||'',currentPosition:p.currentPosition||'',yearsExperience:String(p.yearsExperience||0),skills:(p.skills||[]).join(', '),projects:(p.projects||[]).join(', '),targetRole:p.targetRole||'',careerGoal:p.careerGoal||''});setScreen('profile');
  };
  const openDashboard=async()=>{setBusy(true);setError('');try{await loadDashboard(localStorage.getItem('careercoach_token'))}catch(e){setError(e.message);setScreen('account')}finally{setBusy(false)}};
  const choose=type=>{setUserType(type);setMode('register');setError('');setScreen('auth')};
  const submit=async event=>{
    event.preventDefault();setBusy(true);setError('');
    try{
      if(mode==='register'&&form.password!==confirmPassword)throw new Error('Your passwords do not match.');
      const response=await fetch(`${API}/auth/${mode}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...form,userType})});
      const data=await response.json();
      if(!response.ok)throw new Error(data.error||'Something went wrong.');
      localStorage.setItem('careercoach_token',data.token);
      if(mode==='login'){await loadDashboard(data.token);}
      else{setAccount(data.user);setUserType(data.user.userType||userType);setScreen('account');}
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
      setSuccess(data.message||'Profile saved successfully.');await loadDashboard(localStorage.getItem('careercoach_token'));
    }catch(e){setError(e.message||'Unable to connect. Please try again.')}finally{setBusy(false)}
  };
  const signOut=()=>{localStorage.removeItem('careercoach_token');setAccount(null);setRoadmap(null);setConfirmPassword('');setShowPassword(false);setError('');setSuccess('');setProfile({headline:'',institution:'',degree:'',fieldOfStudy:'',semester:'',currentPosition:'',yearsExperience:'0',skills:'',projects:'',targetRole:'',careerGoal:''});setScreen('home')};
  const field=(label,key,placeholder,required=false,type='text')=><label>{label}<input type={type} required={required} value={profile[key]} onChange={e=>setProfile({...profile,[key]:e.target.value})} placeholder={placeholder}/></label>;
  return <main className="page">
    <nav className="nav"><a className="brand" href="/" onClick={e=>{e.preventDefault();setScreen('home')}}><span className="brand-mark"><Sparkles size={18}/></span>careercoach</a><div className="nav-actions"><span className="nav-note">Your next chapter starts here</span><button className="nav-signin" onClick={()=>{setMode('login');setError('');setScreen('auth')}}>Sign in</button></div></nav>
    {checkingSession&&<section className="session-loading"><span className="brand-mark"><Sparkles size={18}/></span><p>Preparing your workspace…</p></section>}
    {!checkingSession&&screen==='home'&&<><section className="hero"><div className="eyebrow"><span className="pulse"/> CAREER GROWTH, REIMAGINED</div><h1>Your ambition.<br/><span>Your next move.</span></h1><p className="hero-copy">A smarter way to build a career you’re excited about. Get guidance that grows with you — from your first internship to your next big leap.</p><div className="choice-label">FIRST, WHERE ARE YOU IN YOUR JOURNEY?</div><div className="paths">{paths.map(({type,title,detail,icon:Icon,tag})=><button className="path-card" key={type} onClick={()=>choose(type)}><div className="path-top"><span className="path-icon"><Icon size={22}/></span><span className="path-tag">{tag}</span></div><h2>{title}</h2><p>{detail}</p><span className="path-link">Explore your path <ArrowUpRight size={16}/></span></button>)}</div><div className="below-note">Your journey, your pace. One step at a time.</div></section><section className="features">{features.map(({icon:Icon,title,text})=><article className="feature" key={title}><Icon size={20}/><h3>{title}</h3><p>{text}</p></article>)}</section></>}
    {!checkingSession&&screen==='auth'&&<section className="auth-wrap"><button className="back-link" onClick={()=>setScreen('home')}><ArrowLeft size={15}/> Back</button><div className="auth-card"><div className="auth-icon">{userType==='student'?<GraduationCap size={23}/>:<BriefcaseBusiness size={23}/>}</div><div className="auth-kicker">{userType==='student'?'STUDENT ACCOUNT':'PROFESSIONAL ACCOUNT'}</div><h1>{mode==='register'?'Create your account':'Welcome back'}</h1><p className="auth-sub">{mode==='register'?'Start building a career path that feels like yours.':'Sign in to continue your career journey.'}</p><form onSubmit={submit}>{mode==='register'&&<label>Full name<input autoComplete="name" required maxLength="120" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Your name"/></label>}<label>Email address<input type="email" autoComplete="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com"/></label><label>Password<div className="password-field"><input type={showPassword?'text':'password'} autoComplete={mode==='register'?'new-password':'current-password'} minLength="8" maxLength="72" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="At least 8 characters"/><button type="button" className="password-toggle" aria-label={showPassword?'Hide password':'Show password'} onClick={()=>setShowPassword(!showPassword)}>{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button></div></label>{mode==='register'&&<label>Confirm password<input type="password" autoComplete="new-password" minLength="8" maxLength="72" required value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} placeholder="Re-enter your password"/></label>}{error&&<div className="form-error" role="alert">{error}</div>}<button className="submit-btn" disabled={busy}>{busy?'Please wait…':mode==='register'?'Create account':'Sign in'} <ArrowUpRight size={16}/></button></form><p className="switch-mode">{mode==='register'?'Already have an account?':'New to CareerCoach?'} <button onClick={()=>{setMode(mode==='register'?'login':'register');setError('')}}>{mode==='register'?'Sign in':'Create an account'}</button></p></div></section>}
    {!checkingSession&&screen==='account'&&<section className="auth-wrap"><div className="auth-card account-card"><div className="auth-icon"><UserRound size={23}/></div><div className="auth-kicker">ACCOUNT {mode==='register'?'CREATED':'READY'}</div><h1>You’re in, {account?.name?.split(' ')[0]}.</h1><p className="auth-sub">Your {account?.userType||userType} account is ready. Let’s add a few details so CareerCoach can shape your next steps around you.</p><button className="submit-btn" onClick={()=>{setError('');setScreen('profile')}}>Set up my career profile <ArrowUpRight size={16}/></button><button className="text-btn" onClick={signOut}>Sign out</button></div></section>}
    {!checkingSession&&screen==='profile'&&<section className="auth-wrap profile-wrap"><button className="back-link" onClick={()=>setScreen(account?.profile?'dashboard':'account')}><ArrowLeft size={15}/> Back</button><div className="auth-card"><div className="auth-icon">{userType==='student'?<GraduationCap size={23}/>:<BriefcaseBusiness size={23}/>}</div><div className="auth-kicker">YOUR CAREER PROFILE · {userType.toUpperCase()}</div><h1>Let’s get to know you.</h1><p className="auth-sub">A little context helps us make your career guidance more relevant. You can update these details later.</p><form onSubmit={saveProfile}>
      {userType==='student'?<>{field('College / institution','institution','Your college or university') }<div className="form-grid">{field('Degree','degree','e.g. B.Tech',true)}{field('Branch / field of study','fieldOfStudy','e.g. Computer Science',true)}{field('Current semester / year','semester','e.g. Semester 3')}</div>{field('Projects','projects','Add project names, separated by commas')}</>:<>{field('Current job title','currentPosition','e.g. Software Engineer',true)}<div className="form-grid">{field('Years of experience','yearsExperience','0',true,'number')}{field('Professional headline','headline','e.g. Frontend Developer')}</div></>}
      {field('Skills','skills','e.g. Python, SQL, React, Communication',true)}{field('Target role','targetRole','What role are you working towards?',true)}<label>Career goal<textarea required rows="3" maxLength="1000" value={profile.careerGoal} onChange={e=>setProfile({...profile,careerGoal:e.target.value})} placeholder="Tell us what you want to achieve next…"/></label>{error&&<div className="form-error" role="alert">{error}</div>}<button className="submit-btn" disabled={busy}>{busy?'Saving profile…':'Save my profile'} <ArrowUpRight size={16}/></button></form></div></section>}
    {!checkingSession&&screen==='dashboard'&&(()=>{
      const p=account?.profile||{};const skills=p.skills||[];const education=p.education?.[0]||{};const projects=p.projects||[];
      const complete=[account?.name,account?.email,p.targetRole,p.careerGoal,skills.length>0,userType==='student'?education.degree&&education.institution:p.currentPosition].filter(Boolean).length;const percent=Math.round(complete/6*100);
      return <section className="dashboard"><div className="dashboard-top"><div><div className="auth-kicker">YOUR CAREER DASHBOARD</div><h1>Welcome back, {account?.name?.split(' ')[0]||'there'}.</h1><p className="dashboard-sub">Small steps today. A stronger career tomorrow.</p></div><button className="logout-btn" onClick={signOut}><LogOut size={15}/> Sign out</button></div>
      <div className="dashboard-grid"><article className="dash-card welcome-card"><div className="dash-card-head"><span className="dash-icon">{userType==='student'?<GraduationCap size={20}/>:<BriefcaseBusiness size={20}/>}</span><span className="path-tag">{userType.toUpperCase()}</span></div><h2>{p.targetRole||'Your next role starts here'}</h2><p>{p.careerGoal||'Add a career goal to help us shape a focused plan for your next move.'}</p><button className="inline-action" onClick={editProfile}>Edit career profile <PencilLine size={15}/></button></article>
      <article className="dash-card progress-card"><div className="dash-card-head"><span className="dash-icon"><TrendingUp size={20}/></span><span className="muted-label">PROFILE COMPLETION</span></div><div className="progress-number">{percent}<small>%</small></div><div className="progress-track"><span style={{width:percent+'%'}}/></div><p>{percent===100?'Your profile looks complete.':'Complete more details to get more relevant recommendations.'}</p><button className="inline-action" onClick={editProfile}>Improve your profile <ArrowUpRight size={15}/></button></article>
      <article className="dash-card"><div className="dash-card-head"><span className="dash-icon"><Code2 size={20}/></span><span className="muted-label">YOUR SKILLS</span></div><div className="skill-tags">{skills.length?skills.map((skill,i)=><span key={skill+i}>{skill}</span>):<p>Add your skills to see them here.</p>}</div><button className="inline-action" onClick={editProfile}>Update skills <ArrowUpRight size={15}/></button></article>
      <article className="dash-card"><div className="dash-card-head"><span className="dash-icon"><BookOpen size={20}/></span><span className="muted-label">{userType==='student'?'EDUCATION':'EXPERIENCE'}</span></div><h3>{userType==='student'?(education.degree||'Education details'):(p.currentPosition||'Current role')}</h3><p>{userType==='student'?[education.fieldOfStudy,education.institution,education.semester].filter(Boolean).join(' · ')||'Add your education details.':p.yearsExperience?p.yearsExperience+' years of experience':'Add your professional experience.'}</p><button className="inline-action" onClick={editProfile}>Update details <ArrowUpRight size={15}/></button></article>
      <article className="dash-card"><div className="dash-card-head"><span className="dash-icon"><Compass size={20}/></span><span className="muted-label">YOUR NEXT STEPS</span></div><ul className="next-list"><li><CheckCircle2 size={15}/> Set a clear target role</li><li><CheckCircle2 size={15}/> Identify skills to strengthen</li><li><CheckCircle2 size={15}/> Build a practical learning plan</li></ul><button className="inline-action" onClick={generateRoadmap} disabled={roadmapBusy}>{roadmapBusy?'Building your roadmap…':roadmap?'Refresh my roadmap':'Generate my roadmap'} <Sparkles size={15}/></button>{roadmapError&&<p className="roadmap-error" role="alert">{roadmapError}</p>}</article>
      <article className="dash-card"><div className="dash-card-head"><span className="dash-icon"><FileText size={20}/></span><span className="muted-label">PROJECTS & PORTFOLIO</span></div><h3>{projects.length?projects.length+' projects added':'Showcase your work'}</h3><p>{projects.length?projects.join(' · '):'Add projects that demonstrate your skills and experience.'}</p><button className="inline-action" onClick={editProfile}>Manage projects <ArrowUpRight size={15}/></button></article></div>
      <CareerToolkit profile={{...p,userId:account?.id}}/>
      {roadmap&&<section className="roadmap-section"><div className="roadmap-heading"><div><div className="auth-kicker">YOUR PERSONALIZED PLAN</div><h2>Your career roadmap</h2></div><span className="roadmap-duration">{roadmap.roadmap?.estimatedDuration||'Your action plan'}</span></div><p className="roadmap-summary">{roadmap.roadmap?.summary}</p>{roadmap.roadmap?.skillGaps?.length>0&&<div className="roadmap-gaps"><strong>Skills to strengthen</strong><div className="skill-tags">{roadmap.roadmap.skillGaps.map((skill,i)=><span key={skill+i}>{skill}</span>)}</div></div>}<div className="milestone-grid">{(roadmap.roadmap?.milestones||[]).map((step,i)=><article className="milestone-card" key={step.title+i}><div className="milestone-number">0{i+1}</div><span className="muted-label">{step.timeframe}</span><h3>{step.title}</h3><p>{step.objective}</p><ul>{(step.tasks||[]).map((task,j)=><li key={j}>{task}</li>)}</ul>{step.outcome&&<div className="milestone-outcome">Outcome: {step.outcome}</div>}</article>)}</div>{roadmap.roadmap?.weeklyHabits?.length>0&&<div className="weekly-habits"><strong>Weekly habits</strong><ul>{roadmap.roadmap.weeklyHabits.map((habit,i)=><li key={i}>{habit}</li>)}</ul></div>}</section>}
      <div className="dashboard-foot"><Sparkles size={16}/> Your dashboard will grow as you make progress. CareerCoach is just getting started.</div></section>;
    })()}
    {!checkingSession&&screen==='complete'&&<section className="auth-wrap"><div className="auth-card account-card"><div className="auth-icon success-icon"><CheckCircle2 size={23}/></div><div className="auth-kicker">PROFILE SAVED</div><h1>You’re ready for what’s next.</h1><p className="auth-sub">{success} Your CareerCoach profile is now set up. Next, we’ll use it to build your personalized career dashboard.</p><button className="submit-btn" onClick={()=>setScreen('profile')}>Edit profile</button><button className="text-btn" onClick={signOut}>Sign out</button></div></section>}
    <footer>© {new Date().getFullYear()} CareerCoach <span>Made for what’s next.</span></footer>
  </main>
}
