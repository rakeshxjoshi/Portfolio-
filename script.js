// Theme toggle
const root = document.documentElement;
const savedTheme = localStorage.getItem('theme');
if (savedTheme) {
  root.classList.toggle('dark', savedTheme === 'dark');
} else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
  root.classList.add('dark');
}
document.getElementById('themeToggle').addEventListener('click', () => {
  const isDark = root.classList.toggle('dark');
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
});

// Mobile drawer
const drawer = document.getElementById('drawer');
const mobileMenu = document.getElementById('mobileMenu');
function closeDrawer(){ drawer.classList.remove('open'); mobileMenu.setAttribute('aria-expanded','false'); }
mobileMenu.addEventListener('click', () => {
  const open = drawer.classList.toggle('open');
  mobileMenu.setAttribute('aria-expanded', String(open));
});
// Close drawer on wide screens
window.addEventListener('resize', () => { if (window.innerWidth >= 860) closeDrawer(); });
window.closeDrawer = closeDrawer;

// Year
document.getElementById('year').textContent = new Date().getFullYear();

// Projects data
const PROJECTS = [
  { title: "Real-Time Sentiment Classifier", type: "ML Models", stack: ["Python","scikit-learn","FastAPI"], description: "A production-ready API for text sentiment analysis, featuring real-time inference and monitoring hooks.", github: "https://github.com/yourhandle/sentiment-api", demo: "https://example.com/sentiment-demo", image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=1200&auto=format&fit=crop" },
  { title: "Medical Image Classifier", type: "Deep Learning", stack: ["Python","TensorFlow","Keras"], description: "CNN-based classifier for chest X-rays with Grad-CAM visualizations and model interpretability reports.", github: "https://github.com/yourhandle/med-imaging", demo: "https://example.com/med-imaging", image: "https://images.unsplash.com/photo-1581090700227-1e37b190418e?q=80&w=1200&auto=format&fit=crop" },
  { title: "Time-Series Demand Forecasting", type: "Data Analysis", stack: ["Python","Prophet","Pandas"], description: "Forecasting pipeline with feature stores, cross-validation, and interactive dashboards for SKU-level planning.", github: "https://github.com/yourhandle/ts-forecasting", demo: "https://example.com/ts-forecasting", image: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=1200&auto=format&fit=crop" },
  { title: "Open-Source NLP Toolkit", type: "Open Source", stack: ["Python","SpaCy"], description: "Reusable components for text pre-processing, feature extraction, and evaluation.", github: "https://github.com/yourhandle/nlp-toolkit", demo: "https://example.com/nlp-toolkit", image: "https://images.unsplash.com/photo-1526378722484-bd91ca387e72?q=80&w=1200&auto=format&fit=crop" },
];

// Render projects
const projectGrid = document.getElementById('projectGrid');
function projectCard(p){
  return `<article class="card">
    <div class="thumb"><img src="${p.image}" alt="${p.title}"></div>
    <div class="content">
      <h3>${p.title}</h3>
      <div class="meta">${p.type}</div>
      <p>${p.description}</p>
      <div class="tags">${p.stack.map(s=>`<span class="tag">${s}</span>`).join('')}</div>
      <p><a href="${p.github}" target="_blank" rel="noreferrer">Code</a> · <a href="${p.demo}" target="_blank" rel="noreferrer">Live Demo</a></p>
    </div>
  </article>`;
}
function renderProjects(filter="All"){
  projectGrid.innerHTML = PROJECTS
    .filter(p => filter==="All" || p.type===filter)
    .map(projectCard).join('');
}
renderProjects();
document.getElementById('projectFilter').addEventListener('change', (e)=> renderProjects(e.target.value));

// Blog data
const BLOG_POSTS = [
  { id:1, title:"Vectorizing Text Like a Pro: From TF‑IDF to Transformers", date:"2025-05-08", category:"ML Tutorials", excerpt:"A tour of text representations, with practical tips on choosing the right approach for your dataset." },
  { id:2, title:"Productionizing Models with FastAPI and Docker", date:"2025-03-17", category:"Python Tips", excerpt:"Step-by-step guide to shipping robust inference services without the yak-shaving." },
  { id:3, title:"Reading Learning Curves to Debug Training", date:"2025-01-22", category:"AI Research", excerpt:"How to quickly diagnose bias/variance issues from your training charts." },
];
const blogGrid = document.getElementById('blogGrid');
const blogSearch = document.getElementById('blogSearch');
const blogCategory = document.getElementById('blogCategory');

// Lightweight local comments stored in localStorage
const COMMENTS_KEY = 'comments_store';
let comments = {};
try { comments = JSON.parse(localStorage.getItem(COMMENTS_KEY)) || {}; } catch { comments = {}; }
function saveComments(){ localStorage.setItem(COMMENTS_KEY, JSON.stringify(comments)); }

function blogCard(post){
  const list = (comments[post.id] || []).map(c=>`<div class="meta">💬 ${c}</div>`).join('');
  return `<article class="card">
    <div class="content">
      <h3>${post.title}</h3>
      <div class="meta">${new Date(post.date).toLocaleDateString()} — <strong>${post.category}</strong></div>
      <p>${post.excerpt}</p>
      <div class="comment-add">
        <label class="visually-hidden" for="c${post.id}">Add comment</label>
        <input id="c${post.id}" type="text" placeholder="Write a comment..." />
        <button class="btn small" onclick="addComment(${post.id})">Post</button>
      </div>
      <div class="comments">${list || '<span class="muted">No comments yet. Be the first!</span>'}</div>
    </div>
  </article>`;
}
function renderBlog(){
  const q = blogSearch.value.toLowerCase();
  const cat = blogCategory.value;
  const filtered = BLOG_POSTS.filter(p => 
    (!q || p.title.toLowerCase().includes(q) || p.excerpt.toLowerCase().includes(q)) &&
    (cat==="All" || p.category===cat)
  );
  blogGrid.innerHTML = filtered.map(blogCard).join('');
}
window.addComment = function(postId){
  const input = document.getElementById('c'+postId);
  const text = input.value.trim();
  if(!text) return;
  comments[postId] = [...(comments[postId]||[]), text];
  saveComments();
  input.value = "";
  renderBlog();
}
blogSearch.addEventListener('input', renderBlog);
blogCategory.addEventListener('change', renderBlog);
renderBlog();

// Tiny Naive Bayes Sentiment Demo
const demoInput = document.getElementById('demoInput');
const demoBadge = document.getElementById('demoBadge');
const samples = [
  { text: "I love this project, it works great!", label: "positive" },
  { text: "Terrible results and many bugs.", label: "negative" },
  { text: "Amazing accuracy and fast training.", label: "positive" },
  { text: "Not useful, poor performance.", label: "negative" },
];
function tokenize(s){ return s.toLowerCase().replace(/[^a-z\s]/g,"").split(/\s+/).filter(Boolean); }
function trainNB(samples){
  const labels = [...new Set(samples.map(s=>s.label))];
  const vocab = new Map();
  const counts = {}; const totals = {}; const priors = {};
  labels.forEach(l=>{ counts[l]=[]; totals[l]=0; priors[l] = samples.filter(s=>s.label===l).length+1; });
  const priorTotal = Object.values(priors).reduce((a,b)=>a+b,0);
  labels.forEach(l=> priors[l] /= priorTotal);

  const docs = {}; labels.forEach(l=> docs[l]=[]);
  samples.forEach(s => docs[s.label].push(tokenize(s.text)));
  Object.values(docs).flat().forEach(tokens => tokens.forEach(t=>{ if(!vocab.has(t)) vocab.set(t,vocab.size); }));
  const V = vocab.size;
  labels.forEach(l=>{ counts[l]=new Array(V).fill(1); totals[l]=V; });
  labels.forEach(l=> docs[l].forEach(doc=> doc.forEach(t=>{ const i=vocab.get(t); counts[l][i]+=1; totals[l]+=1; })));
  function predict(text){
    const tokens = tokenize(text);
    const logProbs = {};
    labels.forEach(l=>{
      let lp = Math.log(priors[l]);
      tokens.forEach(t=>{ const i=vocab.get(t); if(i!==undefined){ lp += Math.log(counts[l][i]/totals[l]); } });
      logProbs[l]=lp;
    });
    const best = Object.entries(logProbs).sort((a,b)=>b[1]-a[1])[0][0];
    return best;
  }
  return { predict };
}
const model = trainNB(samples);
function updateDemo(){
  const label = model.predict(demoInput.value);
  demoBadge.textContent = label.toUpperCase();
  demoBadge.classList.toggle('neg', label!=='positive');
}
demoInput.addEventListener('input', updateDemo);
updateDemo();
