// Short & simple JS: login/register/forgot + empty inputs on reload
const USERS_KEY = "blinkit_users_v1";
const LAST_KEY  = "blinkit_last_user";
const USE_TOAST = true; // set false to use alert()

const $ = id => document.getElementById(id);
const toast = (m,t='info',ms=2000)=> {
  if(!USE_TOAST) return alert(m);
  const b = $('toast'); if(!b) return;
  b.textContent = m; b.className = `toast show ${t}`; clearTimeout(b._t); b._t = setTimeout(()=>b.className='toast hidden', ms);
};

// Basic storage helpers
const loadUsers = ()=> JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
const saveUsers = u=> localStorage.setItem(USERS_KEY, JSON.stringify(u));
const saveLastUser = id => localStorage.setItem(LAST_KEY, JSON.stringify(String(id)));

// normalize: email->lowercase ; phone->last10
const normalize = v => { if(!v) return ""; v = String(v).trim(); return v.includes('@') ? v.toLowerCase() : v.replace(/\D/g,'').slice(-10); };
const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((v||'').trim());
const isPhone = v => String(v||'').replace(/\D/g,'').length === 10;
const isValidId = v => v.includes('@') ? isEmail(v) : isPhone(v);

// Tabs
$('loginTab').onclick = ()=> { $('loginForm').classList.remove('hidden'); $('registerForm').classList.add('hidden'); $('loginTab').classList.add('active'); $('registerTab').classList.remove('active'); $('loginIdentifier').focus(); };
$('registerTab').onclick = ()=> { $('registerForm').classList.remove('hidden'); $('loginForm').classList.add('hidden'); $('registerTab').classList.add('active'); $('loginTab').classList.remove('active'); $('firstName').focus(); };

// Prevent autofill and clear forms: reset + briefly readonly to block browser fill
function clearAll(){
  document.querySelectorAll('input').forEach(i => {
    i.value = '';
    i.readOnly = true;            // block autofill
    setTimeout(()=> i.readOnly = false, 200); // remove after small delay
  });
}
document.addEventListener('DOMContentLoaded', ()=> { clearAll(); setTimeout(clearAll,150); setTimeout(clearAll,700); });

// REGISTER
$('registerForm').onsubmit = e => {
  e.preventDefault();
  const fn = $('firstName').value.trim(), ln = $('lastName').value.trim();
  const id = $('registerIdentifier').value.trim(), pw = $('registerPassword').value, cp = $('confirmPassword').value;
  if(!fn || !ln) return toast('Full name required','error');
  if(!isValidId(id)) return toast('Invalid email/phone','error');
  if(pw.length < 6) return toast('Password must be 6+ chars','error');
  if(pw !== cp) return toast('Passwords do not match','error');

  const users = loadUsers();
  if(users.some(u => normalize(u.identifier) === normalize(id))) return toast('Account exists','error');
  users.push({ firstName: fn, lastName: ln, identifier: id, password: pw, createdAt: new Date().toISOString() });
  saveUsers(users);
  $('registerForm').reset();
  clearAll();
  toast('Account created!','success');
  setTimeout(()=> $('loginTab').click(), 500);
};

// LOGIN
$('loginForm').onsubmit = e => {
  e.preventDefault();
  const id = $('loginIdentifier').value.trim(), pw = $('loginPassword').value;
  if(!isValidId(id)) return toast('Invalid login ID','error');
  if(!pw) return toast('Password required','error');

  const users = loadUsers();
  const user = users.find(u => normalize(u.identifier) === normalize(id));
  if(!user) return toast('Account not found','error');
  if(user.password !== pw) return toast('Wrong password','error');

  saveLastUser(user.identifier); // store identifier as string
  $('loginForm').reset(); clearAll();
  toast('Login successful','success');
  setTimeout(()=> location.href = 'welcome.html', 700);
};

// FORGOT / RESET
$('forgotBtn').onclick = ()=> { $('resetPanel').classList.add('show'); $('resetPanel').setAttribute('aria-hidden','false'); $('resetIdentifier').focus(); };
$('cancelResetBtn').onclick = ()=> { $('resetPanel').classList.remove('show'); clearAll(); };

$('doResetBtn').onclick = ()=>{
  const id = $('resetIdentifier').value.trim(), np = $('resetNewPassword').value, cp = $('resetConfirmPassword').value;
  if(!isValidId(id)) return toast('Invalid email/phone','error');
  if(np.length < 6) return toast('Password must be 6+ chars','error');
  if(np !== cp) return toast('Passwords do not match','error');

  const users = loadUsers();
  const idx = users.findIndex(u => normalize(u.identifier) === normalize(id));
  if(idx === -1) return toast('Account not found','error');
  users[idx].password = np; users[idx].updatedAt = new Date().toISOString();
  saveUsers(users);
  $('resetPanel').classList.remove('show'); clearAll();
  toast('Password reset successfully','success');
};
