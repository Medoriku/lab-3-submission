// Lightweight demo JS for cmm.html - no backend, in-browser demo posts

// Lightweight demo JS for cmm.html - no backend, in-browser demo posts

// demo items include a `created` timestamp (ms) so we can sort by newest first
const demoItems = [
  {id:1,title:'Recycled PLA Sheets',category:'3D Printing',location:'ITLP Lab',pickup:'Mon 3–5pm',weight:12,notes:'Several sheets, slightly warped',img:'img/recycled pla.png',claimed:false,verified:true,created: Date.now() - 1000*60*60*24*3},
  {id:2,title:'Plywood Scrap',category:'Wood',location:'Engineering Shop',pickup:'Tue 10–2pm',weight:30,notes:'Various offcuts and small sheets',img:'img/plywood scrap.png',claimed:false,verified:false,created: Date.now() - 1000*60*60*24*5},
  {id:3,title:'Assorted Electronics',category:'Electronics',location:'Physics Dept - Storage',pickup:'Flexible',weight:8,notes:'Cables, small boards, sensors',img:'img/assorted electronics.png',claimed:false,verified:false,created: Date.now() - 1000*60*60*24*7},
  {id:4,title:'Copper Tubing',category:'Metal',location:'Fabrication Shop',pickup:'Wed 1–4pm',weight:15,notes:'Short lengths of copper tubing',img:'img/Copper tube.png',claimed:false,verified:false,created: Date.now() - 1000*60*60*24*2},
  {id:5,title:'Canvas Scraps',category:'Textiles',location:'Art Department',pickup:'Thu 9–12pm',weight:6,notes:'Large canvas offcuts',img:'img/canvas scraps.png',claimed:false,verified:true,created: Date.now() - 1000*60*60*24*10},
  {id:6,title:'PLA Pellets',category:'3D Printing',location:'ITLP Storage',pickup:'Fri 2–4pm',weight:5,notes:'Clear pellets for extrusion',img:'img/pla.png',claimed:false,verified:false,created: Date.now() - 1000*60*60*24*1},
  {id:7,title:'Acrylic Sheet',category:'Material',location:'Engineering Shop',pickup:'Mon 10–1pm',weight:7,notes:'2mm clear sheets',img:'img/acrylic sheet.png',claimed:false,verified:false,created: Date.now() - 1000*60*60*24*4},
  {id:8,title:'Stepper Motors',category:'Electronics',location:'Robotics Lab',pickup:'Flexible',weight:4,notes:'NEMA17 steppers, working',img:'img/stepper motors.png',claimed:false,verified:false,created: Date.now() - 1000*60*60*24*6},
  {id:9,title:'Plywood Offcuts',category:'Wood',location:'Architecture Studio',pickup:'Tue 3–6pm',weight:22,notes:'Multiple small pieces',img:'img/plywood offcuts.png',claimed:false,verified:false,created: Date.now() - 1000*60*60*24*8},
  {id:10,title:'Metal Brackets',category:'Metal',location:'Maintenance',pickup:'Wed 9–11am',weight:10,notes:'Various L-brackets',img:'img/metalbrackets.png',claimed:false,verified:false,created: Date.now() - 1000*60*60*24*9},
  
  {id:11,title:'Failed Prints',category:'3D Printing',location:'ITLP',pickup:'Thu 1–3pm',weight:3,notes:'Failed prints suitable for recycling',img:'img/failed prints.png',claimed:false,verified:true,created: Date.now() - 1000*60*60*24*11},
  {id:12,title:'Rolls of Fabric',category:'Textiles',location:'Costume Shop',pickup:'Fri 10–2pm',weight:25,notes:'Partial fabric rolls (cotton blend)',img:'img/rolls of fabric.png',claimed:false,verified:false,created: Date.now() - 1000*60*60*24*12},
  {id:13,title:'PVC Pipes',category:'Material',location:'Civil Eng Shop',pickup:'Mon 2–5pm',weight:18,notes:'Short sections of PVC',img:'img/pvc pipes.png',claimed:false,verified:false,created: Date.now() - 1000*60*60*24*13},
  {id:14,title:'Computer Fans',category:'Electronics',location:'IT Dept',pickup:'Flexible',weight:2,notes:'Various sizes, some noisy',img:'img/computerfans.png',claimed:false,verified:false,created: Date.now() - 1000*60*60*24*14},
  {id:15,title:'Steel Rods',category:'Metal',location:'Machine Shop',pickup:'Tue 8–11am',weight:45,notes:'Assorted diameters',img:'img/steel rods.png',claimed:false,verified:false,created: Date.now() - 1000*60*60*24*15},
  {id:16,title:'Cardboard Boxes',category:'Material',location:'Recycling Hub',pickup:'Anytime',weight:12,notes:'Flattened boxes',img:'img/cardboardboxes.png',claimed:false,verified:false,created: Date.now() - 1000*60*60*24*16},
  {id:17,title:'Scrap Leather',category:'Textiles',location:'Leather Lab',pickup:'Thu 2–5pm',weight:4,notes:'Small scrap pieces',img:'img/scrap leather.png',claimed:false,verified:false,created: Date.now() - 1000*60*60*24*17},
  {id:18,title:'Old Keyboard',category:'Electronics',location:'Computer Lab Storage',pickup:'Fri 1–4pm',weight:9,notes:'Keyboards with some missing keys',img:'img/old keyboard.png',claimed:false,verified:false,created: Date.now() - 1000*60*60*24*18},
  {id:19,title:'Nylon Filament',category:'3D Printing',location:'Design Studio',pickup:'Mon 11–1pm',weight:6,notes:'Half-full spools',img:'img/nylonfilament.png',claimed:false,verified:false,created: Date.now() - 1000*60*60*24*19},
  {id:20,title:'Glass Jars',category:'Material',location:'Chemistry Dept',pickup:'Wed 3–5pm',weight:14,notes:'Clean glass jars for storage',img:'img/glassjars.png',claimed:false,verified:false,created: Date.now() - 1000*60*60*24*20},
  {id:21,title:'Acrylic Sheets',category:'Material',location:'Engineering Shop',pickup:'Mon 10–1pm',weight:7,notes:'2mm clear sheets',img:'img/acrylic sheets.png',claimed:false,verified:false,created: Date.now() - 1000*60*60*24*21},
  {id:22,title:'Electrical Wire',category:'Electronics',location:'Maintenance Storage',pickup:'Flexible',weight:11,notes:'Bulk spooled wire',img:'img/electrical wire.png',claimed:false,verified:false,created: Date.now() - 1000*60*60*24*22},
  {id:23,title:'Foam Sheets',category:'Material',location:'Packaging',pickup:'Thu 9–12pm',weight:5,notes:'Thin foam sheets',img:'img/foamsheets.png',claimed:false,verified:false,created: Date.now() - 1000*60*60*24*23},
  {id:24,title:'Aluminum Cans (clean)',category:'Metal',location:'Sustainability Office',pickup:'Anytime',weight:20,notes:'Collected cans for reuse',img:'img/aluminum cans.png',claimed:false,verified:true,created: Date.now() - 1000*60*60*24*24},
  {id:25,title:'Mixed Fasteners',category:'Material',location:'Hardware Closet',pickup:'Mon 8–10am',weight:2,notes:'Nails, screws, bolts mixed',img:'img/mixedfasteners.png',claimed:false,verified:false,created: Date.now() - 1000*60*60*24*25}
];

// configuration: initial visible items
const INITIAL_VISIBLE = 8;
let expanded = false;

function sortedItems(){
  return demoItems.slice().sort((a,b)=> (b.created||0) - (a.created||0));
}

function el(q){return document.querySelector(q)}
function els(q){return Array.from(document.querySelectorAll(q))}

function renderTiles(items){
  const container = el('#tiles');
  container.innerHTML = '';
  const list = items;
  const toShow = expanded ? list : list.slice(0, INITIAL_VISIBLE);
  toShow.forEach(item=>{
    const div = document.createElement('div');
    div.className = 'tile';
    div.innerHTML = `
      <div class="thumb">${item.img?('<img src="'+item.img+'" alt="'+item.title+'"/>') : '<div class="placeholder">'+((item.title||'Item').split(' ').slice(0,2).map(w=>w[0]).join(''))+'</div>'}</div>
      <h3>${item.title} ${item.verified?'<span style="background:#8dc63f;color:#fff;padding:3px 8px;border-radius:10px;font-size:12px;margin-left:8px;">Verified</span>':''}</h3>
  <div class="meta">${item.category} • ${item.location} • ${item.weight} lbs</div>
  <div class="meta">Pickup: ${item.pickup || 'TBD'}</div>
  <div class="meta">${item.notes}</div>
      <div class="actions">
  <button class="btn-small claim-btn" data-id="${item.id}">${item.claimed? 'Reserved' : 'Reserve'}</button>
        <button class="btn-small" data-id="${item.id}" onclick="viewDetails(${item.id})">View</button>
      </div>
    `;
    container.appendChild(div);
  });
}

function viewDetails(id){
  const item = demoItems.find(d=>d.id===id);
  alert(item.title + '\n\n' + item.notes + '\n\nLocation: ' + item.location + '\nWeight: ' + item.weight + ' lbs');
}

function claimItem(id){
  const item = demoItems.find(d=>d.id===id);
  if(!item) return;
  if(confirm('Reserve "'+item.title+'"?')){
    item.claimed = true;
    updateDiverted();
    renderTiles(currentItems());
  }
}

function updateDiverted(){
  const total = demoItems.filter(d=>d.claimed).reduce((s,i)=>s+i.weight,0);
  el('#diverted').textContent = total;
}

function currentItems(){
  const cat = el('#categoryFilter').value;
  const q = el('#search').value.trim().toLowerCase();
  return sortedItems().filter(it=>{
    if(cat!=='all' && it.category!==cat) return false;
    if(q && !(it.title.toLowerCase().includes(q) || it.location.toLowerCase().includes(q) || it.category.toLowerCase().includes(q))) return false;
    return true;
  })
}

// Event wiring
window.addEventListener('DOMContentLoaded',()=>{
  renderTiles(sortedItems());
  updateDiverted();

  el('#categoryFilter').addEventListener('change',()=>renderTiles(currentItems()));
  el('#search').addEventListener('input',()=>renderTiles(currentItems()));

  document.addEventListener('click',e=>{
    if(e.target.matches('.claim-btn')){
      const id = Number(e.target.dataset.id);
      claimItem(id);
    }
  });

  // Modal open/close
  el('#newPostBtn').addEventListener('click',()=>{
    el('#postModal').setAttribute('aria-hidden','false');
  });
  el('#cancelPost').addEventListener('click',()=>{
    el('#postModal').setAttribute('aria-hidden','true');
  });

  // Login modal wiring
  const loginBtn = el('#loginBtn');
  if(loginBtn){
    loginBtn.addEventListener('click',()=>{
      el('#loginModal').setAttribute('aria-hidden','false');
      // focus email for keyboard users
      setTimeout(()=> el('#loginEmail').focus(),60);
    });
  }
  const loginCancel = el('#loginCancel');
  if(loginCancel){
    loginCancel.addEventListener('click',()=>{
      el('#loginModal').setAttribute('aria-hidden','true');
    });
  }

  // show/hide password
  const showPw = el('#showPassword');
  if(showPw){
    showPw.addEventListener('change',e=>{
      const pw = el('#loginPassword');
      if(pw) pw.type = e.target.checked ? 'text' : 'password';
    });
  }

  // login form - simple client-side validation and simulated success
  const loginForm = el('#loginForm');
  const loginError = el('#loginError');
  if(loginForm){
    loginForm.addEventListener('submit',e=>{
      e.preventDefault();
      const f = new FormData(loginForm);
      const email = (f.get('email')||'').trim();
      const password = (f.get('password')||'').trim();
      loginError.style.display = 'none';
      if(!email || !password){
        loginError.textContent = 'Please enter both email and password.'; loginError.style.display = 'block'; return;
      }
      // basic email pattern
      const ok = /\S+@\S+\.\S+/.test(email);
      if(!ok){ loginError.textContent = 'Please enter a valid email address.'; loginError.style.display = 'block'; return; }

      // Simulate successful login: set flag in sessionStorage and close modal
      try{ sessionStorage.setItem('cmm_user', JSON.stringify({email:email,logged:true})); }catch(err){}
      el('#loginModal').setAttribute('aria-hidden','true');
      // Update UI: replace login button with user email short
      if(loginBtn){ loginBtn.textContent = email.split('@')[0]; loginBtn.setAttribute('aria-haspopup','false'); }
    });
  }

  // Post form
  el('#postForm').addEventListener('submit',e=>{
    e.preventDefault();
    const f = new FormData(e.target);
    const nextId = demoItems.reduce((m,i)=>Math.max(m,i.id),0)+1;
    const file = (e.target.querySelector('input[name="image"]')||{}).files && e.target.querySelector('input[name="image"]').files[0];
    const handleNewItem = imgSrc => {
      const newItem = {
        id: nextId,
        title: f.get('title'),
        category: f.get('category'),
        location: f.get('location'),
        pickup: f.get('pickup') || 'TBD',
        weight: Number(f.get('weight')||0),
        notes: f.get('notes')||'',
        img: imgSrc || null,
        created: Date.now(),
        claimed:false,
        verified:false
      };
      demoItems.unshift(newItem);
      el('#postModal').setAttribute('aria-hidden','true');
      e.target.reset();
      renderTiles(sortedItems());
      updateDiverted();
    };

    if(file){
      const reader = new FileReader();
      reader.onload = function(ev){
        handleNewItem(ev.target.result);
      };
      reader.readAsDataURL(file);
    } else {
      handleNewItem(null);
    }
  });

  // show more toggle
  const toggleBtn = el('#toggleMore');
  if(toggleBtn){
    toggleBtn.addEventListener('click',()=>{
      expanded = !expanded;
      toggleBtn.textContent = expanded ? 'Show less' : 'Show more';
      renderTiles(sortedItems());
    });
  }

});
