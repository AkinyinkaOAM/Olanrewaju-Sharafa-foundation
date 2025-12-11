// Universal simple JS for forms, navigation toggles and CSV export / localStorage
document.addEventListener('DOMContentLoaded', () => {
  // set years in footers
  const year = new Date().getFullYear();
  ['year','yearAbout','yearServices','yearApply','yearContact'].forEach(id=>{
    const el = document.getElementById(id);
    if(el) el.textContent = year;
  });

  // hamburger toggle
  document.querySelectorAll('.hamburger').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const nav = document.querySelector('.main-nav');
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', !expanded);
      nav.style.display = nav.style.display === 'flex' ? 'none' : 'flex';
    });
  });

  // application tabs
  document.querySelectorAll('.apply-switch .tab').forEach(tab=>{
    tab.addEventListener('click', ()=> {
      document.querySelectorAll('.apply-switch .tab').forEach(t=>t.classList.remove('active'));
      tab.classList.add('active');
      const target = tab.dataset.target;
      document.querySelectorAll('.apply-panel').forEach(panel=>{
        panel.classList.toggle('active', panel.id === target);
      });
    });
  });

  // forms: gather all forms with data-type
  document.querySelectorAll('form[data-type]').forEach(form=>{
    form.addEventListener('submit', (e)=>{
      e.preventDefault();
      const type = form.dataset.type || 'generic';
      const data = new FormData(form);
      const obj = {};
      data.forEach((v,k)=>obj[k]=v);
      obj._submitted = new Date().toISOString();
      saveSubmission(type, obj);
      showSubmissionSuccess(form, type);
      form.reset();
    });
  });

  // newsletter subscription
  const news = document.getElementById('newsletterForm');
  if(news){
    news.addEventListener('submit', (e)=>{
      e.preventDefault();
      const fm = new FormData(news);
      const email = fm.get('email');
      if(!email) return;
      saveSubmission('newsletter', {email, _submitted: new Date().toISOString()});
      showTinyToast('Subscribed! Check your inbox.');
      news.reset();
    });
  }

  // CSV download buttons
  function downloadCSV(rows, filename='export.csv'){
    if(!rows || !rows.length) return showTinyToast('No data to export');
    const keys = Object.keys(rows[0]);
    const csv = [keys.join(',')].concat(rows.map(r=>keys.map(k=>JSON.stringify(r[k]||'')).join(','))).join('\n');
    const blob = new Blob([csv], {type:'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  }

  // download buttons
  document.getElementById('downloadScholarBtn')?.addEventListener('click', ()=>{
    const rows = getSaved('scholarship');
    downloadCSV(rows, 'scholarship_submissions.csv');
  });
  document.getElementById('downloadGrantBtn')?.addEventListener('click', ()=>{
    const rows = getSaved('grant');
    downloadCSV(rows, 'grant_submissions.csv');
  });
  document.getElementById('downloadContactBtn')?.addEventListener('click', ()=>{
    const rows = getSaved('contact');
    downloadCSV(rows, 'contact_messages.csv');
  });

  // helper utilities
  function showSubmissionSuccess(form, type){
    const msg = document.createElement('div');
    msg.className = 'toast';
    msg.style.position='fixed';
    msg.style.right='18px';
    msg.style.bottom='18px';
    msg.style.background='linear-gradient(90deg,var(--purple),var(--orange))';
    msg.style.color='#fff';
    msg.style.padding='12px 16px';
    msg.style.borderRadius='10px';
    msg.style.boxShadow='0 8px 30px rgba(0,0,0,0.18)';
    msg.textContent = (type === 'contact') ? 'Message sent. We will reply within 2 business days.' : 'Application received. Check your email for next steps.';
    document.body.appendChild(msg);
    setTimeout(()=>{ msg.style.opacity=0; setTimeout(()=>msg.remove(),400); }, 3500);
  }

  function showTinyToast(text){
    const t = document.createElement('div');
    t.className = 'toast';
    t.style.position='fixed';
    t.style.left='18px';
    t.style.bottom='18px';
    t.style.background='rgba(0,0,0,0.8)';
    t.style.color='#fff';
    t.style.padding='8px 12px';
    t.style.borderRadius='8px';
    t.textContent = text;
    document.body.appendChild(t);
    setTimeout(()=>{ t.style.opacity=0; setTimeout(()=>t.remove(),400); }, 2000);
  }

  // localStorage helpers for submissions
  function saveSubmission(type, record){
    // map form types to keys
    const key = mapType(type);
    const arr = JSON.parse(localStorage.getItem(key)||'[]');
    arr.push(record);
    localStorage.setItem(key, JSON.stringify(arr));
    // also push to "all" for quick reference
    const all = JSON.parse(localStorage.getItem('os_all')||'[]'); all.push({type, record}); localStorage.setItem('os_all', JSON.stringify(all));
  }
  function mapType(t){
    if(t.includes('scholar')) return 'scholarship';
    if(t.includes('grant')) return 'grant';
    if(t.includes('contact')) return 'contact';
    if(t.includes('newsletter')) return 'newsletter';
    return t;
  }
  function getSaved(type){
    const key = mapType(type);
    return JSON.parse(localStorage.getItem(key)||'[]');
  }

  // small accessibility - let Enter on tabs toggle
  document.querySelectorAll('.apply-switch .tab').forEach(t=>{
    t.addEventListener('keydown', (e)=>{ if(e.key === 'Enter') t.click(); });
  });

  // pre-animate visible cards (makes cards appear staggered)
  const cards = document.querySelectorAll('.card, .program, .story, .doc');
  cards.forEach((c,i)=>{ c.style.animationDelay = (i*90)+'ms'; });

});
