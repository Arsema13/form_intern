import React, { useState, useMemo, useRef } from 'react';
import { 
  User, Mail, SendHorizontal, Phone, 
  BookOpen, Briefcase, FileText, CheckCircle2, 
  ArrowRight, Loader2, Video, PenTool, 
  TrendingUp, Instagram, Shield,
  Lock, Unlock, Globe, Cpu, Zap, ExternalLink, Settings, Upload, X
} from 'lucide-react';

// Your Verified Deployment URL
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbw-5WkUuzqMBHZ4YKvkpHXXbwq12y7AHgB0HT1Zrbz9-nO8AI2BVdwVl0AYwFZz8aIA/exec";

export default function ApplicationForm() {
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [file, setFile] = useState(null);
  const [isVerified, setIsVerified] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [requestStatus, setRequestStatus] = useState('idle'); // idle, sending, done
  
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    telegram: '',
    phone: '',
    role: 'content-creator',
    status: 'student',
    socialHandle: '',
    expectations: ''
  });

  const roles = [
    { id: 'content-creator', title: 'Faceless Creator', icon: <Video size={22}/> },
    { id: 'script-writer', title: 'Script Writer', icon: <PenTool size={22}/> },
    { id: 'sales', title: 'Sales', icon: <TrendingUp size={22}/> }
  ];

  const progress = useMemo(() => {
    const fields = Object.values(formData).filter(v => v.trim() !== '').length;
    const fileAdded = file ? 1 : 0;
    const verifiedPoint = isVerified ? 1 : 0;
    return Math.round(((fields + fileAdded + verifiedPoint) / 10) * 100);
  }, [formData, file, isVerified]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) setFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isVerified) return alert("Please verify first.");
    setIsSubmitting(true);

    let fileData = null;
    if (file) {
      fileData = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(file);
      });
    }

    // Mapping exactly to what the Apps Script expects
    const submissionData = {
      type: 'application',
      name: formData.name,
      email: formData.email,
      telegram: formData.telegram,
      phone: formData.phone,
      role: formData.role,
      status: formData.status,
      socialHandle: formData.socialHandle,
      expectations: formData.expectations,
      appliedAt: new Date().toLocaleString(),
      fileName: file ? file.name : 'No file',
      fileData: fileData 
    };

    try {
      // Note: 'no-cors' is necessary for Google Apps Script but means we can't read the response body.
      // We rely on the fetch not throwing an error to assume success.
      await fetch(SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors', 
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submissionData)
      });
      setSubmitted(true);
    } catch (error) {
      console.error("Submission error:", error);
      alert("Transmission failed. Check your internet connection.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRequestEdit = async (e) => {
    e.preventDefault();
    setRequestStatus('sending');
    const email = e.target.requestEmail.value;
    const reason = e.target.requestReason.value;

    try {
      await fetch(SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        body: JSON.stringify({ 
            type: 'edit-request', 
            email: email, 
            reason: reason, 
            timestamp: new Date().toLocaleString() 
        })
      });
      setRequestStatus('done');
      setTimeout(() => { setShowEditModal(false); setRequestStatus('idle'); }, 2500);
    } catch (err) {
      alert("Request failed. Please try again later.");
      setRequestStatus('idle');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '', email: '', telegram: '', phone: '',
      role: 'content-creator', status: 'student',
      socialHandle: '', expectations: ''
    });
    setFile(null);
    setIsVerified(false);
    setSubmitted(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  if (submitted) {
    return (
      <div className="container">
        <div className="success-card animate-in">
          <div className="success-icon-wrapper">
             <CheckCircle2 size={60} className="success-check-icon" />
          </div>
          <h2 className="title-gradient">Application Secured</h2>
          <div className="success-details">
             <p>Welcome to the ecosystem, <strong>{formData.name}</strong>.</p>
             <p className="success-meta">Your application has been successfully submitted.</p>
          </div>
          
          <div className="edit-request-box">
            <Settings size={18} />
            <div>
               <h4>Need to modify your data?</h4>
               <p>To prevent duplicates, editing requires admin authorization. Submit an official request below.</p>
               <button onClick={() => setShowEditModal(true)} className="request-link-btn">
                 Request Edit Access <ExternalLink size={14}/>
               </button>
            </div>
          </div>

          <div className="success-steps">
            <div className="step-item"><Zap size={16}/> <span>Queue Position: Processing</span></div>
            <div className="step-item"><Globe size={16}/> <span>Notification: via Telegram</span></div>
          </div>
          
          <button onClick={resetForm} className="btn-secondary">
            Submit New Application
          </button>
        </div>

        {showEditModal && (
          <div className="modal-overlay">
            <div className="modal-content animate-in">
              <button className="close-modal" onClick={() => setShowEditModal(false)}><X size={20}/></button>
              <h3 className="title-gradient" style={{fontSize: '1.5rem'}}>Request Access</h3>
              <p style={{fontSize: '0.8rem', color: '#94a3b8', marginBottom: '20px'}}>Your request will be sent to TOVA Admins for review.</p>
              
              {requestStatus === 'done' ? (
                <div className="success-indicator"><CheckCircle2 size={30} /> Request Sent!</div>
              ) : (
                <form onSubmit={handleRequestEdit}>
                  <div className="group">
                    <label>Registration Email</label>
                    <input name="requestEmail" type="email" required placeholder="Email used in application" />
                  </div>
                  <div className="group">
                    <label>Reason for change</label>
                    <textarea name="requestReason" required placeholder="What needs to be updated?" rows="2" />
                  </div>
                  <button type="submit" className="glow-button" disabled={requestStatus === 'sending'}>
                    {requestStatus === 'sending' ? <Loader2 className="animate-spin" size={18}/> : "Submit Request"}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
        <style>{styles}</style>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="form-card animate-in">
        <div className="progress-container">
          <div className="progress-bar" style={{ width: `${progress}%` }}></div>
        </div>

        <header className="header">
          <div className="badge-pill"><Shield size={14} /> <span>TOVA SOFTWARE SOLUTIONS</span></div>
          <h1 className="title-gradient">Architect Your Legacy</h1>
          
          <div className="brand-pitch">
             <p className="pitch-main"> One brand. Two Platforms. Infinite Growth.</p>
             <div className="pitch-grid">
               <span> Stunning Websites: Optimized for SEO & Speed</span>
               <span> Powerful Apps: Native iOS & Android</span>
             </div>
          </div>

          <div className="header-stats">
             <span><Cpu size={12}/> AI-Driven Review</span>
             <span><Globe size={12}/> Global Operations</span>
          </div>
        </header>

        <form onSubmit={handleSubmit} className="form-content">
          <div className="section-label">SELECT YOUR DISCIPLINE</div>
          <div className="role-grid">
            {roles.map((role) => (
              <div key={role.id} className={`role-card ${formData.role === role.id ? 'active' : ''}`} onClick={() => setFormData({...formData, role: role.id})}>
                <div className="role-icon">{role.icon}</div>
                <span>{role.title}</span>
              </div>
            ))}
          </div>

          <div className="section-label">CORE CREDENTIALS</div>
          <div className="grid">
            <div className="group"><label><User size={14}/> Full Name</label><input name="name" required placeholder="Legal Name" value={formData.name} onChange={handleChange} /></div>
            <div className="group"><label><Mail size={14}/> Secure Email</label><input name="email" type="email" required placeholder="address@tova.io" value={formData.email} onChange={handleChange} /></div>
            <div className="group"><label><SendHorizontal size={14}/> Telegram ID</label><input name="telegram" required placeholder="@handle" value={formData.telegram} onChange={handleChange} /></div>
            <div className="group"><label><Phone size={14}/> Contact Line</label><input name="phone" required placeholder="+251..." value={formData.phone} onChange={handleChange} /></div>
            <div className="group">
              <label><Briefcase size={14}/> Current Standing</label>
              <select name="status" value={formData.status} onChange={handleChange} className="fancy-select">
                <option value="student">Student</option>
                <option value="employee">Employee</option>
                <option value="entrepreneur">Tech Entrepreneur</option>
                <option value="graduate">Graduate</option>
              </select>
            </div>
            <div className="group"><label><Instagram size={14}/> Social links</label><input name="socialHandle" required placeholder="Tiktok, Instagram... Links" value={formData.socialHandle} onChange={handleChange} /></div>
          </div>

          <div className="section-label">ASSET UPLOAD</div>
          <div className="group">
            <label><FileText size={14}/> Cv / Resume (PDF)</label>
            <div className={`upload-zone ${file ? 'file-ready' : ''}`} onClick={() => fileInputRef.current.click()}>
              <input ref={fileInputRef} type="file" className="hidden-input" onChange={handleFileChange} accept=".pdf,.doc,.docx" />
              {!file ? (
                <div className="upload-prompt"><Upload size={20}/> <span>Drop asset or click to browse</span></div>
              ) : (
                <div className="file-indicator"><CheckCircle2 size={18} color="#22c55e"/> <span>{file.name}</span></div>
              )}
            </div>
          </div>

          <div className="group">
             <label><BookOpen size={14}/> Vision Statement</label>
             <textarea name="expectations" rows="3" required placeholder="What value do you bring to the TOVA ecosystem?" value={formData.expectations} onChange={handleChange} />
          </div>

          <div className="verify-box group">
            <div className={`verify-track ${isVerified ? 'verified' : ''}`} onClick={() => setIsVerified(!isVerified)}>
                <div className={`verify-slider ${isVerified ? 'slide-on' : ''}`}>
                    {isVerified ? <Unlock size={18} /> : <Lock size={18} />}
                </div>
                <span className="verify-text">{isVerified ? "IDENTITY VERIFIED" : "SLIDE TO VERIFY"}</span>
            </div>
          </div>

          <button type="submit" className="glow-button" disabled={isSubmitting || !isVerified}>
            {isSubmitting ? <><Loader2 className="animate-spin" size={18} /> TRANSMITTING...</> : <>SUBMIT APPLICATION <ArrowRight size={18} /></>}
          </button>
        </form>
      </div>

      <style>{styles}</style>
    </div>
  );
}

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;800&display=swap');
  :root { --bg: #020617; --card-bg: #0f172a; --accent: #3b82f6; --border: rgba(255, 255, 255, 0.08); }
  .container { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: var(--bg); padding: 20px; font-family: 'Plus Jakarta Sans', sans-serif; color: white; box-sizing: border-box; }
  .form-card { width: 100%; max-width: 750px; background: var(--card-bg); border: 1px solid var(--border); border-radius: 40px; padding: 50px; position: relative; overflow: hidden; box-sizing: border-box; }
  .progress-container { position: absolute; top: 0; left: 0; width: 100%; height: 4px; background: rgba(255,255,255,0.05); }
  .progress-bar { height: 100%; background: linear-gradient(90deg, #3b82f6, #2dd4bf); transition: 0.6s cubic-bezier(0.4, 0, 0.2, 1); }
  .header { text-align: center; margin-bottom: 40px; }
  .title-gradient { font-size: 2.5rem; font-weight: 800; background: linear-gradient(to bottom, #fff, #94a3b8); -webkit-background-clip: text; -webkit-text-fill-color: transparent; margin: 10px 0; }
  .brand-pitch { background: rgba(255,255,255,0.03); border: 1px solid var(--border); padding: 20px; border-radius: 24px; margin: 20px 0; text-align: left; }
  .pitch-main { font-weight: 800; color: #fff; margin-bottom: 10px; font-size: 1rem; }
  .pitch-grid { display: grid; grid-template-columns: 1fr; gap: 5px; font-size: 0.85rem; color: #94a3b8; }
  .header-stats { display: flex; justify-content: center; gap: 20px; font-size: 10px; font-weight: 800; color: #64748b; text-transform: uppercase; margin-top: 15px; }
  .header-stats span { display: flex; align-items: center; gap: 5px; }
  .badge-pill { display: inline-flex; align-items: center; gap: 8px; background: rgba(59, 130, 246, 0.1); color: #60a5fa; padding: 6px 14px; border-radius: 100px; font-size: 10px; font-weight: 800; border: 1px solid rgba(59, 130, 246, 0.2); }
  .section-label { font-size: 10px; font-weight: 800; color: #475569; letter-spacing: 1.5px; margin: 25px 0 15px; border-bottom: 1px solid var(--border); padding-bottom: 8px; }
  .role-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; }
  .role-card { background: rgba(2, 6, 23, 0.5); border: 1px solid var(--border); padding: 25px 15px; border-radius: 20px; cursor: pointer; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 12px; transition: 0.4s; font-size: 0.85rem; }
  .role-icon { width: 45px; height: 45px; background: rgba(255,255,255,0.03); border-radius: 14px; display: flex; align-items: center; justify-content: center; color: #94a3b8; }
  .role-card.active { border-color: var(--accent); background: rgba(59, 130, 246, 0.05); }
  .role-card.active .role-icon { background: var(--accent); color: white; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
  .group { display: flex; flex-direction: column; gap: 10px; margin-bottom: 20px; }
  label { color: #64748b; font-size: 0.75rem; font-weight: 600; display: flex; align-items: center; gap: 8px; text-transform: uppercase; }
  input, textarea, .fancy-select { background: rgba(2, 6, 23, 0.8); border: 1px solid var(--border); padding: 16px; border-radius: 16px; color: white; width: 100%; box-sizing: border-box; outline: none; transition: 0.3s; }
  input:focus, textarea:focus { border-color: var(--accent); }
  .upload-zone { border: 2px dashed var(--border); border-radius: 18px; padding: 30px; text-align: center; cursor: pointer; color: #64748b; transition: 0.4s; }
  .upload-zone:hover { border-color: var(--accent); }
  .hidden-input { display: none; }
  .verify-track { height: 60px; background: #020617; border: 1px solid var(--border); border-radius: 100px; position: relative; cursor: pointer; display: flex; align-items: center; padding: 6px; }
  .verify-slider { width: 48px; height: 48px; background: var(--accent); border-radius: 50%; display: flex; align-items: center; justify-content: center; transition: 0.4s; z-index: 2; }
  .slide-on { margin-left: calc(100% - 48px); background: #22c55e; }
  .verify-text { width: 100%; text-align: center; font-size: 0.75rem; color: #475569; position: absolute; font-weight: 800; z-index: 1; }
  .glow-button { width: 100%; background: var(--accent); color: white; border: none; padding: 20px; border-radius: 20px; font-weight: 800; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 12px; box-shadow: 0 10px 30px rgba(59, 130, 246, 0.3); transition: 0.4s; }
  .success-card { text-align: center; background: var(--card-bg); padding: 50px 40px; border-radius: 40px; border: 1px solid var(--border); width: 100%; max-width: 550px; }
  .success-icon-wrapper { width: 80px; height: 80px; background: rgba(34, 197, 94, 0.1); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px; }
  .success-check-icon { color: #22c55e; }
  .edit-request-box { background: rgba(59, 130, 246, 0.05); border: 1px solid rgba(59, 130, 246, 0.2); padding: 20px; border-radius: 24px; display: flex; gap: 15px; text-align: left; margin: 25px 0; }
  .edit-request-box h4 { margin: 0 0 5px 0; font-size: 0.9rem; color: #fff; }
  .edit-request-box p { margin: 0; font-size: 0.75rem; color: #64748b; line-height: 1.4; }
  .request-link-btn { background: none; border: none; padding: 0; display: inline-flex; align-items: center; gap: 5px; margin-top: 10px; color: #3b82f6; text-decoration: none; font-size: 0.8rem; font-weight: 800; cursor: pointer; }
  .success-steps { background: rgba(0,0,0,0.2); border-radius: 20px; padding: 20px; display: flex; flex-direction: column; gap: 12px; margin-bottom: 25px; }
  .step-item { display: flex; align-items: center; gap: 10px; font-size: 0.8rem; font-weight: 600; color: #94a3b8; }
  .step-item span { color: #3b82f6; }
  .btn-secondary { background: rgba(255,255,255,0.03); color: white; border: 1px solid var(--border); padding: 18px; border-radius: 18px; cursor: pointer; width: 100%; font-weight: 800; font-size: 0.85rem; }
  .animate-in { animation: fadeInUp 0.7s ease-out; }
  @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
  
  /* Modal Styles */
  .modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(2, 6, 23, 0.85); backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 20px; box-sizing: border-box; }
  .modal-content { background: var(--card-bg); border: 1px solid var(--border); border-radius: 32px; padding: 40px; width: 100%; max-width: 450px; position: relative; }
  .close-modal { position: absolute; top: 20px; right: 20px; background: none; border: none; color: #64748b; cursor: pointer; }
  .success-indicator { display: flex; flex-direction: column; align-items: center; gap: 10px; color: #22c55e; font-weight: 800; padding: 20px 0; }
  
  @media (max-width: 650px) { .grid, .role-grid { grid-template-columns: 1fr; } .form-card { padding: 30px 20px; } .title-gradient { font-size: 2rem; } }
`;