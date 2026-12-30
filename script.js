/* ============================================================
   PORTFOLIO DATA LAYER
   ============================================================ */

let projects = [];
let isDevMode = false;
let editingProjectId = null;
let lightboxImages = [];
let lightboxIndex = 0;
let fadeObserver = null;
let pageContent = null;
let adminGitHubToken = '';
let adminGitHubRepo = 'seif-aldeen/seif-aldeen.github.io';
let adminGitHubBranch = 'main';
let adminDirty = false;
let publishing = false;
const draftKey = 'seif.admin.draft.v1';
function storeDraft() {
  if (!isDevMode) return;
  try { localStorage.setItem(draftKey, JSON.stringify({projects, pageContent})); }
  catch (_) { showToast('Draft is too large for browser storage. Keep this tab open.'); }
}
function restoreDraft() {
  try {
    const value = JSON.parse(localStorage.getItem(draftKey));
    if (!Array.isArray(value?.projects)) return;
    if (!confirm('Restore the unpublished draft saved in this browser? Cancel discards the draft.')) {
      localStorage.removeItem(draftKey);
      return;
    }
    projects = value.projects;
    pageContent = value.pageContent || {};
    sanitizeProjects();
    adminDirty = true;
  } catch (_) {}
}
let currentProjectFilter = 'All';

function normalizeCoverSettings(project) {
  var source = project.coverSettings || {};
  var clamp = function(value, min, max, fallback) {
    var parsed = Number(value);
    return Number.isFinite(parsed) ? Math.min(max, Math.max(min, parsed)) : fallback;
  };
  return {
    focusX: clamp(source.focusX, 0, 100, 50),
    focusY: clamp(source.focusY, 0, 100, 50),
    zoom: clamp(source.zoom, 1, 2.5, 1)
  };
}

function normalizeStatusColor(value) {
  var color = String(value || '').trim();
  return /^#[0-9a-f]{6}$/i.test(color) ? color.toLowerCase() : '';
}

function presetStatusColor(tone) {
  return {
    neutral: '#475569', complete: '#475569',
    production: '#c2410c',
    prefab: '#1d4ed8',
    progress: '#d97706', warning: '#d97706',
    success: '#059669', validated: '#059669',
    purple: '#7c3aed', danger: '#dc2626'
  }[tone] || '#475569';
}

function statusTextColor(color) {
  var safe = normalizeStatusColor(color) || '#475569';
  var red = parseInt(safe.slice(1, 3), 16);
  var green = parseInt(safe.slice(3, 5), 16);
  var blue = parseInt(safe.slice(5, 7), 16);
  return ((red * 299 + green * 587 + blue * 114) / 1000) > 165 ? '#08101f' : '#ffffff';
}

function statusBadgeHtml(project) {
  var tone = String(project.statusTone || 'neutral').replace(/[^a-z0-9_-]/gi, '') || 'neutral';
  var custom = normalizeStatusColor(project.statusColor);
  var style = custom ? ' style="--status-bg:' + custom + ';--status-fg:' + statusTextColor(custom) + '"' : '';
  return '<span class="project-status status-' + tone + (custom ? ' status-custom' : '') + '"' + style + '>' + escHtml(project.status || 'Project') + '</span>';
}

function sanitizeProjects() {
  projects.forEach(function(p) {
    if (p.images) p.images = p.images.filter(function(img) { return img.src && img.src.indexOf('via.placeholder') === -1; });
    if (!p.detail) p.detail = {};
    if (!p.detail.highlights) p.detail.highlights = '';
    if (!p.detail.milestones) p.detail.milestones = '';
    if (!p.detail.deliverables) p.detail.deliverables = '';
    if (!p.detail.challenges) p.detail.challenges = '';
    if (!p.detail.results) p.detail.results = '';
    if (!p.detail.technologies) p.detail.technologies = '';
    if (!p.detail.objective) p.detail.objective = '';
    if (!p.detail.decisions) p.detail.decisions = '';
    p.coverSettings = normalizeCoverSettings(p);
    p.featured = Boolean(p.featured);
    p.hidden = Boolean(p.hidden);
    p.approvalPending = Boolean(p.approvalPending);
    p.status = p.status || '';
    p.statusTone = p.statusTone || 'neutral';
    p.statusColor = normalizeStatusColor(p.statusColor);
    p.categories = Array.isArray(p.categories) ? p.categories.filter(Boolean) : [];
    if (!p.rating) p.rating = '';
    if (!p.reviewTitle) p.reviewTitle = '';
    if (!p.reviewText) p.reviewText = '';
    if (!p.reviewDate) p.reviewDate = '';
  });
}

async function loadData(callback) {
  // Use the bundled projects immediately, including when opened directly.
  if (Array.isArray(window.PORTFOLIO_DATA) && window.PORTFOLIO_DATA.length) {
    projects = structuredClone(window.PORTFOLIO_DATA);
  } else {
    try {
      var response = await fetch('portfolio-data.json', {cache:'no-store'});
      var data = await response.json();
      if (!response.ok || !Array.isArray(data)) throw Error('Invalid project list');
      projects = data;
    } catch (_) {
      projects = [];
    }
  }
  sanitizeProjects();
  if (callback) callback();
}

function saveData(callback) {
  adminDirty = true;
  storeDraft();
  updateAdminPublishState();
  if (callback) callback('');
}

async function loadPageContent(callback) {
  pageContent = window.PORTFOLIO_PAGE_CONTENT;
  if (!pageContent) {
    try { pageContent = await (await fetch('site-content.json', {cache:'no-store'})).json(); }
    catch (_) { pageContent = {}; }
  }
  if (callback) callback();
}

function savePageContent(callback) {
  adminDirty = true;
  storeDraft();
  updateAdminPublishState();
  if (callback) callback(true);
}

function getProject(id) {
  return projects.find(function(p) { return p.id === id; });
}

function escHtml(str) {
  var d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML.replaceAll('"','&quot;').replaceAll("'",'&#39;');
}

/* ============================================================
   MEDIA HELPERS
   ============================================================ */
function isVideoUrl(url) {
  if (!url) return false;
  return /drive\.google\.com/.test(url) || /youtube\.com|youtu\.be/.test(url) || /\.(mp4|webm|ogg|mov)(\?|$)/i.test(url);
}

function getEmbedUrl(src) {
  var gDriveMatch = src.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (gDriveMatch) return 'https://drive.google.com/file/d/' + gDriveMatch[1] + '/preview';
  var gIdMatch = src.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (gIdMatch) return 'https://drive.google.com/file/d/' + gIdMatch[1] + '/preview';
  var ytMatch = src.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]+)/);
  if (ytMatch) return 'https://www.youtube.com/embed/' + ytMatch[1];
  return src;
}

function coverOf(item) {
  if (!item) return '';
  return (item.type || detectMediaType(item.src)) === 'video' ? item.poster || '' : item.src;
}
function detectMediaType(src) {
  return isVideoUrl(src) ? 'video' : 'image';
}

function compressImage(dataUrl, maxW, maxH, quality, cb) {
  var img = new Image();
  img.onload = function() {
    var w = img.width, h = img.height;
    if (w <= maxW && h <= maxH) { cb(dataUrl); return; }
    var r = Math.min(maxW / w, maxH / h, 1);
    var c = document.createElement('canvas');
    c.width = Math.round(w * r); c.height = Math.round(h * r);
    var ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, c.width, c.height);
    cb(c.toDataURL('image/jpeg', quality));
  };
  img.onerror = function() { cb(dataUrl); };
  img.src = dataUrl;
}

function openImageEditor(dataUrl, callback) {
  var overlay = document.createElement('div');
  overlay.className = 'admin-modal-overlay';
  overlay.innerHTML = '<div class="admin-modal" style="max-width:650px;text-align:center;"><div class="admin-modal-header"><h2>\u270F\u200dEdit Image</h2></div><div class="admin-modal-body"><div id="imgEditStage" style="position:relative;max-height:380px;overflow:hidden;margin-bottom:14px;border-radius:8px;background:#0f172a;display:flex;align-items:center;justify-content:center;cursor:crosshair;"><img id="editImgPreview" src="" style="max-width:100%;max-height:360px;object-fit:contain;transition:transform 0.25s;display:block;"><canvas id="imgCropCanvas" style="position:absolute;top:0;left:0;width:100%;height:100%;display:none;cursor:crosshair;"></canvas></div><div id="cropInfo" style="display:none;color:var(--text-muted);font-size:0.85rem;margin-bottom:8px;">Drag to select crop area</div><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;"><button class="admin-btn" id="imgRotateL">\u21BA Rotate</button><button class="admin-btn" id="imgRotateR">\u21BB Rotate</button><button class="admin-btn" id="imgFlipH">\u2194 Flip</button><button class="admin-btn" id="imgFlipV">\u2195 Flip</button><button class="admin-btn" id="imgCropBtn">\u2702 Crop</button></div></div><div class="admin-modal-footer"><button class="button button-secondary" id="imgEditCancel">Cancel</button><button class="button button-primary" id="imgEditSave">Apply</button></div></div>';
  document.body.appendChild(overlay);

  var img = overlay.querySelector('#editImgPreview');
  var stage = overlay.querySelector('#imgEditStage');
  var cropCanvas = overlay.querySelector('#imgCropCanvas');
  var cropCtx = cropCanvas.getContext('2d');
  var cropInfo = overlay.querySelector('#cropInfo');
  var currentAngle = 0, flippedH = false, flippedV = false;
  var cropping = false, cropMode = false;
  var cropRect = { x: 0, y: 0, w: 0, h: 0 };
  var dragStart = null;
  var canvas = document.createElement('canvas');
  var ctx = canvas.getContext('2d');
  var srcImg = new Image();

  srcImg.onload = function() {
    canvas.width = srcImg.width; canvas.height = srcImg.height;
    ctx.drawImage(srcImg, 0, 0);
    img.src = dataUrl;
    img.onload = function() { updateCropCanvas(); };
    updateCropCanvas();
  };
  srcImg.src = dataUrl;

  function updatePreview() {
    var tf = '';
    if (currentAngle !== 0) tf += 'rotate(' + currentAngle + 'deg) ';
    if (flippedH) tf += 'scaleX(-1) ';
    if (flippedV) tf += 'scaleY(-1) ';
    img.style.transform = tf.trim();
    if (cropMode) updateCropCanvas();
  }

  function updateCropCanvas() {
    if (!cropMode) { cropCanvas.style.display = 'none'; return; }
    cropCanvas.style.display = 'block';
    var rect = stage.getBoundingClientRect();
    cropCanvas.width = rect.width;
    cropCanvas.height = rect.height;
    cropCtx.clearRect(0, 0, cropCanvas.width, cropCanvas.height);
    cropCtx.drawImage(img, 0, 0, cropCanvas.width, cropCanvas.height);
    if (cropRect.w > 0 && cropRect.h > 0) {
      cropCtx.fillStyle = 'rgba(0,0,0,0.55)';
      cropCtx.fillRect(0, 0, cropCanvas.width, cropCanvas.height);
      cropCtx.clearRect(cropRect.x, cropRect.y, cropRect.w, cropRect.h);
      cropCtx.strokeStyle = '#f59e0b';
      cropCtx.lineWidth = 2;
      cropCtx.strokeRect(cropRect.x, cropRect.y, cropRect.w, cropRect.h);
    }
  }

  function getStagePos(e) {
    var rect = stage.getBoundingClientRect();
    var x = (e.clientX || e.touches?.[0]?.clientX || 0) - rect.left;
    var y = (e.clientY || e.touches?.[0]?.clientY || 0) - rect.top;
    return { x: Math.max(0, Math.min(x, rect.width)), y: Math.max(0, Math.min(y, rect.height)) };
  }

  function startCropDrag(e) {
    if (!cropMode) return;
    e.preventDefault();
    dragStart = getStagePos(e);
    cropRect = { x: dragStart.x, y: dragStart.y, w: 0, h: 0 };
    cropInfo.textContent = 'Release to set crop area';
    cropping = true;
  }

  function moveCropDrag(e) {
    if (!cropping || !cropMode) return;
    e.preventDefault();
    var pos = getStagePos(e);
    cropRect.x = Math.min(dragStart.x, pos.x);
    cropRect.y = Math.min(dragStart.y, pos.y);
    cropRect.w = Math.abs(pos.x - dragStart.x);
    cropRect.h = Math.abs(pos.y - dragStart.y);
    updateCropCanvas();
  }

  function endCropDrag(e) {
    if (!cropping) return;
    cropping = false;
    if (cropRect.w < 10 || cropRect.h < 10) {
      cropRect = { x: 0, y: 0, w: 0, h: 0 };
      cropInfo.textContent = 'Selection too small, try again';
    } else {
      cropInfo.textContent = 'Crop area selected. Press Apply Crop or drag again.';
    }
    updateCropCanvas();
  }

  stage.addEventListener('mousedown', startCropDrag);
  document.addEventListener('mousemove', moveCropDrag);
  document.addEventListener('mouseup', endCropDrag);
  stage.addEventListener('touchstart', startCropDrag, { passive: false });
  document.addEventListener('touchmove', moveCropDrag, { passive: false });
  document.addEventListener('touchend', endCropDrag);

  function applyTransform() {
    var w = srcImg.width, h = srcImg.height;
    var rad = currentAngle * Math.PI / 180;
    var sin = Math.abs(Math.sin(rad)), cos = Math.abs(Math.cos(rad));
    var nw = Math.ceil(w * cos + h * sin), nh = Math.ceil(w * sin + h * cos);
    canvas.width = nw; canvas.height = nh;
    ctx.clearRect(0, 0, nw, nh);
    ctx.save();
    ctx.translate(nw / 2, nh / 2);
    ctx.rotate(rad);
    ctx.scale(flippedH ? -1 : 1, flippedV ? -1 : 1);
    ctx.drawImage(srcImg, -w / 2, -h / 2);
    ctx.restore();
    return canvas.toDataURL('image/jpeg', 0.92);
  }

  overlay.querySelector('#imgRotateL').addEventListener('click', function() { currentAngle = (currentAngle - 90) % 360; updatePreview(); });
  overlay.querySelector('#imgRotateR').addEventListener('click', function() { currentAngle = (currentAngle + 90) % 360; updatePreview(); });
  overlay.querySelector('#imgFlipH').addEventListener('click', function() { flippedH = !flippedH; updatePreview(); });
  overlay.querySelector('#imgFlipV').addEventListener('click', function() { flippedV = !flippedV; updatePreview(); });

  function enterCropMode() {
    cropMode = true;
    cropInfo.style.display = 'block';
    cropInfo.textContent = 'Drag on the image to select crop area';
    document.getElementById('imgCropBtn').textContent = '\u2713 Apply Crop';
    cropRect = { x: 0, y: 0, w: 0, h: 0 };
    updateCropCanvas();
  }

  function applyPendingTransforms(cb) {
    if (currentAngle === 0 && !flippedH && !flippedV) { cb(); return; }
    var transformedUrl = applyTransform();
    currentAngle = 0; flippedH = false; flippedV = false;
    var newImg = new Image();
    newImg.onload = function() {
      srcImg = newImg;
      canvas.width = srcImg.width; canvas.height = srcImg.height;
      ctx.drawImage(srcImg, 0, 0);
      img.src = transformedUrl;
      img.onload = function() { cb(); };
    };
    newImg.src = transformedUrl;
  }

  overlay.querySelector('#imgCropBtn').addEventListener('click', function() {
    var btn = document.getElementById('imgCropBtn');
    if (cropMode && cropRect.w > 0 && cropRect.h > 0) {
      var rect = stage.getBoundingClientRect();
      var scaleX = srcImg.naturalWidth / rect.width;
      var scaleY = srcImg.naturalHeight / rect.height;
      var sx = Math.round(cropRect.x * scaleX), sy = Math.round(cropRect.y * scaleY);
      var sw = Math.round(cropRect.w * scaleX), sh = Math.round(cropRect.h * scaleY);
      canvas.width = sw; canvas.height = sh;
      ctx.clearRect(0, 0, sw, sh);
      ctx.drawImage(srcImg, sx, sy, sw, sh, 0, 0, sw, sh);
      var croppedUrl = canvas.toDataURL('image/jpeg', 0.92);
      srcImg = new Image();
      srcImg.onload = function() {
        img.src = croppedUrl;
        currentAngle = 0; flippedH = false; flippedV = false;
        cropMode = false; cropRect = { x: 0, y: 0, w: 0, h: 0 };
        cropCanvas.style.display = 'none';
        cropInfo.style.display = 'none';
        btn.textContent = '\u2702 Crop';
        updatePreview();
      };
      srcImg.src = croppedUrl;
      return;
    }
    if (!cropMode) {
      applyPendingTransforms(function() { enterCropMode(); });
    } else {
      cropMode = false;
      cropInfo.style.display = 'none';
      cropCanvas.style.display = 'none';
      btn.textContent = '\u2702 Crop';
    }
  });

  overlay.querySelector('#imgEditCancel').addEventListener('click', function() { overlay.remove(); });
  overlay.querySelector('#imgEditSave').addEventListener('click', function() {
    if (cropMode) {
      cropMode = false;
      cropCanvas.style.display = 'none';
    }
    callback(applyTransform());
    overlay.remove();
  });
  overlay.addEventListener('click', function(e) { if (e.target === overlay) overlay.remove(); });
}

/* ============================================================
   TOAST
   ============================================================ */
function showToast(msg) {
  var existing = document.querySelector('.admin-toast');
  if (existing) existing.remove();
  var toast = document.createElement('div');
  toast.className = 'admin-toast';
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(function() { toast.remove(); }, 2500);
}

/* ============================================================
   HAMBURGER
   ============================================================ */
function initHamburger() {
  var btn = document.getElementById('hamburger');
  var nav = document.getElementById('nav');
  if (!btn || !nav) return;
  btn.addEventListener('click', function() {
    var isOpen = nav.classList.toggle('open');
    btn.classList.toggle('active');
    btn.setAttribute('aria-expanded', isOpen);
  });
  function closeMenu() {
    nav.classList.remove('open');
    btn.classList.remove('active');
    btn.setAttribute('aria-expanded', 'false');
  }
  nav.querySelectorAll('a').forEach(function(link) {
    link.addEventListener('click', closeMenu);
  });
  document.addEventListener('keydown', function(event) {
    if (event.key !== 'Escape' || !nav.classList.contains('open')) return;
    closeMenu();
    btn.focus();
  });
}

/* ============================================================
   SCROLL ANIMATIONS
   ============================================================ */
function setupFadeObserver() {
  try {
    fadeObserver = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        fadeObserver.unobserve(entry.target);
      });
    }, { threshold: 0, rootMargin: '90px 0px' });
  } catch (_) {}
}

function observeFadeElements() {
  document.querySelectorAll('.fade-in:not(.visible)').forEach(function(el) {
    if (fadeObserver) fadeObserver.observe(el); else el.classList.add('visible');
  });
}

/* ============================================================
   HEADER SCROLL
   ============================================================ */
function initHeaderScroll() {
  var header = document.getElementById('header');
  if (!header) return;
  window.addEventListener('scroll', function() {
    header.classList.toggle('scrolled', window.scrollY > 50);
  });
}

/* ============================================================
   FOOTER YEAR
   ============================================================ */
function setYear() {
  var el = document.getElementById('year');
  if (el) el.textContent = new Date().getFullYear();
}

/* ============================================================
   RENDER — Index page cards
   ============================================================ */
function renderProjects() {
  var grid = document.getElementById('projectGrid');
  if (!grid) return;
  grid.setAttribute('aria-busy', 'false');
  grid.innerHTML = '';
  grid.className = 'project-browser';
  if (!projects.length && !isDevMode) { grid.innerHTML = '<p>Projects could not load. <a href="index.html#work">Try again</a></p>'; return; }

  var availableProjects = projects.filter(function(project) { return isDevMode || (!project.hidden && !project.approvalPending); });
  const actions=document.querySelector('.hero-actions');
  if (actions) {
    const first=Object.keys(hardwareViews).find(id=>viewMedia(id) && getProject(id).featured);
    const existing=actions.querySelector('.demo-launch');
    if(existing?.dataset.start!==first) {
      existing?.remove();
      if(first) {
        const button=demoLaunch(first,'Interactive demos');
        button.dataset.start=first;
        actions.append(button);
      }
    }
  }
  var heroMeta = document.querySelector('.hero-meta');
  if (heroMeta) {
    heroMeta.querySelector('.product-link')?.remove();
    if (availableProjects.some(p=>p.id==='pocketbench' && p.featured && !p.hidden && !p.approvalPending)) {
      var productLink = document.createElement('a');
      productLink.className = 'product-link';
      productLink.href = 'project.html?id=pocketbench';
      productLink.textContent = 'My first product · PocketBench PT01 →';
      heroMeta.appendChild(productLink);
    }
  }
  var categories = ['All'];
  availableProjects.forEach(function(project) {
    (project.categories || []).forEach(function(category) {
      if (categories.indexOf(category) === -1) categories.push(category);
    });
  });
  if (categories.indexOf(currentProjectFilter) === -1) currentProjectFilter = 'All';

  var filters = document.createElement('div');
  filters.className = 'project-filters';
  filters.setAttribute('aria-label', 'Filter projects');
  categories.forEach(function(category) {
    var button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-controls','projectGrid');
    button.className = 'project-filter' + (category === currentProjectFilter ? ' active' : '');
    button.textContent = category;
    button.setAttribute('aria-pressed', category === currentProjectFilter ? 'true' : 'false');
    button.addEventListener('click', function() { currentProjectFilter = category; renderProjects(); grid.querySelector('.project-filter.active').focus({preventScroll:true}); });
    filters.appendChild(button);
  });
  grid.appendChild(filters);

  var matches = function(project) {
    return currentProjectFilter === 'All' || (project.categories || []).indexOf(currentProjectFilter) !== -1;
  };
  var featured = availableProjects.filter(function(project) { return project.featured && matches(project); });
  var more = availableProjects.filter(function(project) { return !project.featured && matches(project); });

  function createProjectCard(proj) {
    const interactive = viewMedia(proj.id);
    const hasActions = interactive || validRepository(proj.repository);
    const href = 'project.html?id=' + encodeURIComponent(proj.id);
    var card = document.createElement(hasActions ? 'article' : 'a');
    if (!hasActions) card.href = href;
    card.className = 'work-card fade-in' + (proj.hidden ? ' admin-hidden-project' : '');
    card.dataset.projectId = proj.id;
    var overlay = '';
    if (isDevMode) {
      overlay = '<div class="edit-overlay"><button class="admin-edit-btn" data-id="' + proj.id + '" data-action="edit">\u270E\u00a0Edit</button><span class="admin-drag-hint">Drag to reorder</span><button class="admin-del-btn" data-id="' + proj.id + '" title="Delete project">&times;</button></div>';
    }
    var coverHtml = '';
    if (proj.images && proj.images.length > 0 && proj.images[0].src) {
      var framing = normalizeCoverSettings(proj);
      var firstType = proj.images[0].type || detectMediaType(proj.images[0].src);
      var coverStyle = 'object-position:' + framing.focusX + '% ' + framing.focusY + '%;transform:scale(' + framing.zoom + ');transform-origin:' + framing.focusX + '% ' + framing.focusY + '%;';
      var coverImg = !coverOf(proj.images[0]) ? '' : '<img class="card-cover" src="' + escHtml(coverOf(proj.images[0])) + '" alt="' + escHtml(proj.images[0].alt || proj.title) + '" loading="lazy" style="' + coverStyle + '">';
      coverHtml = '<div class="card-cover-viewport">' + coverImg + (firstType === 'video' ? '<span class="card-cover-play">\u25B6</span>' : '') + '</div>';
    }
    if (!coverHtml && ['pocketbench','sonic-guard'].includes(proj.id)) {
      var instrument = proj.id === 'pocketbench';
      coverHtml = '<div class="instrument-cover" aria-hidden="true"><small>' + (instrument ? 'PT01 &nbsp; / &nbsp; ESP32' : 'ULTRASONIC DRIVER') + '</small><strong>' + (instrument ? 'PocketBench' : 'Sonic Guard') + '</strong><span>' + (instrument ? 'Components &nbsp; · &nbsp; Servo &nbsp; · &nbsp; UART' : 'Boost &nbsp; · &nbsp; H-bridge &nbsp; · &nbsp; PWM') + '</span></div>';
    }
    const pairConfig = {
      'cm4-carrier':['carrier-top.webp','original-front.webp','Before · Original','After · KiCad'],
      'hand-gesture-rc':['car-side.webp','car-front.webp','Drive chassis','Front sensors']
    }[proj.id];
    if (pairConfig && framing?.zoom===1 && framing.focusX===50 && framing.focusY===50 && proj.images[0]?.src.endsWith('/'+pairConfig[0])) {
      const other=proj.images.find(x=>x.src.endsWith('/'+pairConfig[1]));
      if(other){
        const pair=proj.id==='cm4-carrier'?[other,proj.images[0]]:[proj.images[0],other];
        coverHtml='<div class="paired-cover">'+pair.map((x,i)=>'<div><img loading="lazy" src="'+escHtml(x.src)+'" alt="'+escHtml(x.alt)+'"><span>'+pairConfig[2+i]+'</span></div>').join('')+'</div>';
      }
    }
    if(proj.id==='suspension'&&proj.images[0]?.src.endsWith('/geometry.webp')){
      coverHtml='<div class="cad-study">'+coverHtml+'<div><strong>Formula Student</strong><span>Double wishbone · CAD</span></div></div>';
    }
    if (!coverHtml) card.classList.add('text-study');
    var ratingHtml = proj.rating ? '<span class="project-rating" aria-label="' + escHtml(proj.rating) + ' out of 5 client rating"><strong>\u2605 ' + escHtml(proj.rating) + '</strong><span>Upwork client review</span></span>' : '';
    var statusHtml = isDevMode || proj.id === 'ctf-robot' ? statusBadgeHtml(proj) : '';
    var hiddenHtml = proj.hidden ? '<span class="project-hidden-badge">Hidden</span>' : '';
    card.innerHTML = overlay + '<div class="project-cover-shell">' + coverHtml + statusHtml + hiddenHtml + '<span class="view-case-study">View Case Study \u2192</span></div><div class="card-content"><span class="card-label">' + escHtml(proj.label) + '</span>' + ratingHtml + '<h3>' + escHtml(proj.title) + '</h3><p>' + escHtml(proj.description) + '</p><ul class="tag-list">' + proj.tags.slice(0, 3).map(function(t) { return '<li>' + escHtml(t) + '</li>'; }).join('') + '</ul></div>';
    if (hasActions) {
      card.classList.add('has-demo');
      const title = card.querySelector('h3');
      const study = document.createElement('a');
      study.className = 'study-link';
      study.href = href;
      study.textContent = title.textContent;
      title.replaceChildren(study);
      if (!isDevMode) setProjectActions(card.querySelector('.card-content'), proj);
    }
    if (isDevMode) {
      card.addEventListener('click', function(e) { e.preventDefault(); openEditor(proj.id); });
      card.addEventListener('mouseenter', function() { var o = card.querySelector('.edit-overlay'); if (o) o.style.opacity = '1'; });
      card.addEventListener('mouseleave', function() { var o = card.querySelector('.edit-overlay'); if (o) o.style.opacity = ''; });
      var deleteButton = card.querySelector('.admin-del-btn');
      if (deleteButton) deleteButton.addEventListener('click', function(e) { e.preventDefault(); e.stopPropagation(); deleteProject(proj.id); });
      card.draggable = true;
      card.addEventListener('dragstart', function(e) { e.dataTransfer.setData('text/plain', proj.id); card.classList.add('dragging'); });
      card.addEventListener('dragend', function() { card.classList.remove('dragging'); });
      card.addEventListener('dragover', function(e) { e.preventDefault(); });
      card.addEventListener('drop', function(e) {
        e.preventDefault(); e.stopPropagation();
        var sourceId = e.dataTransfer.getData('text/plain');
        if (!sourceId || sourceId === proj.id) return;
        var from = projects.findIndex(function(item) { return item.id === sourceId; });
        var to = projects.findIndex(function(item) { return item.id === proj.id; });
        if (from < 0 || to < 0) return;
        var moved = projects.splice(from, 1)[0];
        projects.splice(to, 0, moved);
        saveData(function() { renderProjects(); showToast('Project order updated'); });
      });
    }
    return card;
  }

  function appendGroup(title, groupProjects, className) {
    if (!groupProjects.length) return;
    var section = document.createElement('section');
    section.className = 'project-group ' + className;
    var heading = document.createElement('div');
    heading.className = 'project-group-heading';
    heading.innerHTML = '<h3>' + escHtml(title) + '</h3><span>' + groupProjects.length + ' project' + (groupProjects.length === 1 ? '' : 's') + '</span>';
    var cards = document.createElement('div');
    cards.className = 'work-grid';
    groupProjects.forEach(function(project) { cards.appendChild(createProjectCard(project)); });
    section.appendChild(heading);
    section.appendChild(cards);
    grid.appendChild(section);
  }

  appendGroup('Featured projects', featured, 'featured-projects');

  if (more.length) {
    var moreDetails = document.createElement('details');
    moreDetails.className = 'more-projects-panel';
    moreDetails.open = true;
    var summary = document.createElement('summary');
    summary.innerHTML = '<span><strong>More projects</strong><small>Prototypes, control systems and student work</small></span><span class="more-project-count">' + more.length + (more.length===1?' project':' projects') + '</span>';
    var moreGrid = document.createElement('div');
    moreGrid.className = 'work-grid more-projects-grid';
    more.forEach(function(project) { moreGrid.appendChild(createProjectCard(project)); });
    moreDetails.appendChild(summary);
    moreDetails.appendChild(moreGrid);
    grid.appendChild(moreDetails);
  }

  if (!featured.length && !more.length) {
    var empty = document.createElement('p');
    empty.className = 'project-filter-empty';
    empty.textContent = 'No matches. Select a different category.';
    grid.appendChild(empty);
  }
  if (isDevMode) {
    var addCard = document.createElement('div');
    addCard.className = 'admin-add-card';
    addCard.innerHTML = '<span style="font-size:1.5rem;">+</span> Add Project';
    addCard.addEventListener('click', function() { openEditor(null); });
    grid.appendChild(addCard);
  }
  observeFadeElements();
}

/* ============================================================
   ADMIN PANEL
   ============================================================ */
function deleteProject(id) {
  if (!confirm('Delete project "' + id + '"? This cannot be undone.')) return;
  for (var i = 0; i < projects.length; i++) {
    if (projects[i].id === id) {
      projects.splice(i, 1);
      break;
    }
  }
  saveData(function() {
    renderProjects();
    showToast('Project "' + id + '" deleted');
  });
}

function encodeUtf8Base64(text) {
  var bytes = new TextEncoder().encode(text);
  var binary = '';
  bytes.forEach(function(byte) { binary += String.fromCharCode(byte); });
  return btoa(binary);
}

async function githubPutFile(filePath, contentBase64, message) {
  var safePath = filePath.split('/').map(encodeURIComponent).join('/');
  var endpoint = 'https://api.github.com/repos/' + adminGitHubRepo + '/contents/' + safePath;
  var headers = { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + adminGitHubToken, 'X-GitHub-Api-Version': '2022-11-28' };
  var existing = await fetch(endpoint + '?ref=' + encodeURIComponent(adminGitHubBranch), { headers: headers });
  if (!existing.ok && existing.status !== 404) throw new Error('Unable to check the current file on GitHub. Retry after reconnecting.');
  var sha = existing.ok ? (await existing.json()).sha : null;
  var body = { message: message, content: contentBase64, branch: adminGitHubBranch };
  if (sha) body.sha = sha;
  var response = await fetch(endpoint, { method: 'PUT', headers: Object.assign({ 'Content-Type': 'application/json' }, headers), body: JSON.stringify(body) });
  if (!response.ok) {
    var detail = await response.text();
    throw new Error('GitHub rejected ' + filePath + ' (' + response.status + '): ' + detail.slice(0, 220));
  }
}

async function publishAdminChanges() {
  if (publishing || !adminDirty) return;
  if (!adminGitHubToken) { showGitHubConnectModal(); return; }
  var pendingProjects = projects.filter(function(project) { return project.approvalPending; });
  if (pendingProjects.length) { alert('Publication on hold. Check client permissions, including hidden entries, for ' + pendingProjects.map(function(p){return p.title;}).join(', ')); return; }
  const clientBoards = new Set(['onpole-wearable-pcb','grtb001-telemetry','cm4-carrier']);
  const restricted = projects.filter(p=>clientBoards.has(p.id) && p.images.some(m=>
    /schematic|gerber|\.kicad_|\.zip(?:$|[?#])|\.pdf(?:$|[?#])/i.test((m.src.startsWith('data:')?'':m.src)+' '+(m.alt||''))
  ));
  if (restricted.length) {
    alert('Check client media before publishing. Remove schematics and source documents from ' + restricted.map(p=>p.title).join(', '));
    return;
  }
  if (!confirm('Publish the current portfolio changes to ' + adminGitHubRepo + ' on branch ' + adminGitHubBranch + '? This creates GitHub commits and updates the live site automatically.')) return;
  var publishButton = document.getElementById('adminPublish');
  publishing = true;
  document.querySelector('main').inert = true;
  publishButton.disabled = true;
  publishButton.textContent = 'Publishing…';
  try {
    // Content-only publishing cannot add a local media file referenced by path.
    if (location.protocol === 'file:' || ['127.0.0.1','localhost'].includes(location.hostname)) {
      const treeUrl = 'https://api.github.com/repos/' + adminGitHubRepo + '/git/trees/' + encodeURIComponent(adminGitHubBranch) + '?recursive=1';
      const res = await fetch(treeUrl, {headers: {Authorization: 'Bearer ' + adminGitHubToken}});
      if (!res.ok) throw new Error('Could not check files on GitHub.');
      const tree = await res.json();
      const paths = new Set(tree.tree.map(file=>file.path));
      const required = ['assets/sa.svg','assets/project-reel.mp4','assets/project-poster.webp', ...projects.flatMap(p=>p.images.flatMap(i=>i.poster?[i.src,i.poster]:[i.src])).filter(src=>src.startsWith('assets/'))];
      if (required.some(path=>!paths.has(path))) throw new Error('Deploy the site and new media before publishing content edits.');
    }
    for (var p = 0; p < projects.length; p++) {
      var project = projects[p];
      for (var i = 0; i < (project.images || []).length; i++) {
        var media = project.images[i];
        var match = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/s.exec(media.src || '');
        if (!match) continue;
        var ext = match[1] === 'image/png' ? 'png' : match[1] === 'image/webp' ? 'webp' : 'jpg';
        var mediaPath = 'assets/projects/' + project.id + '/upload-' + Date.now() + '-' + (i + 1) + '.' + ext;
        await githubPutFile(mediaPath, match[2], 'Add media for ' + project.title);
        media.src = mediaPath;
      }
    }
    var pageKeys = Object.keys(pageContent || {});
    for (var k = 0; k < pageKeys.length; k++) {
      var key = pageKeys[k];
      var pageMatch = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/s.exec(pageContent[key] || '');
      if (!pageMatch) continue;
      var pageExt = pageMatch[1] === 'image/png' ? 'png' : pageMatch[1] === 'image/webp' ? 'webp' : 'jpg';
      var pagePath = 'assets/site/' + key.replace(/[^a-z0-9_-]/gi, '-') + '-' + Date.now() + '.' + pageExt;
      await githubPutFile(pagePath, pageMatch[2], 'Update portfolio image ' + key);
      pageContent[key] = pagePath;
    }
    await githubPutFile('portfolio-data.json', encodeUtf8Base64(JSON.stringify(projects, null, 2) + '\n'), 'Update portfolio projects');
    await githubPutFile('portfolio-data.js', encodeUtf8Base64('window.PORTFOLIO_DATA = ' + JSON.stringify(projects, null, 2) + ';\n'), 'Update direct-open project fallback');
    await githubPutFile('site-content.json', encodeUtf8Base64(JSON.stringify(pageContent || {}, null, 2) + '\n'), 'Update portfolio page content');
    await githubPutFile('site-content.js', encodeUtf8Base64('window.PORTFOLIO_PAGE_CONTENT = ' + JSON.stringify(pageContent || {}, null, 2) + ';\n'), 'Update direct-open page fallback');
    try { localStorage.removeItem(draftKey); } catch (_) {}
    adminDirty = false;
    updateAdminPublishState();
    renderProjects();
    showToast('Saved to GitHub. Checking the live site…');
    verifyPages(JSON.stringify(projects), JSON.stringify(pageContent || {}));
  } catch (error) {
    console.error(error);
    showToast(error.message || 'Publish failed');
  } finally {
    publishing = false;
    document.querySelector('main').inert = false;
    publishButton.disabled = !adminDirty;
    publishButton.textContent = adminDirty ? 'Publish changes' : 'Saved to GitHub';
  }
}

async function verifyPages(data, content) {
  var button = document.getElementById('adminPublish');
  if (location.protocol !== 'https:' || location.hostname !== 'seif-aldeen.github.io' || adminGitHubRepo !== 'seif-aldeen/seif-aldeen.github.io') {
    showToast('Saved to GitHub. Check the live site after deployment.');
    return;
  }
  for (var attempt=0; attempt<12; attempt++) {
    await new Promise(function(resolve){setTimeout(resolve, 10000);});
    if (adminDirty || JSON.stringify(projects)!==data || JSON.stringify(pageContent||{})!==content) return;
    try {
      var responses = await Promise.all(['portfolio-data.js','site-content.js'].map(function(file){
        return fetch(file+'?check='+Date.now(),{cache:'no-store'}).then(function(r){return r.text();});
      }));
      var values=responses.map(function(body){return JSON.stringify(JSON.parse(body.slice(body.indexOf('=')+1).trim().replace(/;$/, '')));});
      if (values[0]===data && values[1]===content && !adminDirty) {
        button.textContent='Live data verified';
        showToast('Live project and page data match your changes.');
        return;
      }
    } catch (_) { /* A deployment may still be running. */ }
  }
  if (!adminDirty) button.textContent='Saved · Live update unverified';
}

function updateAdminPublishState() {
  var button = document.getElementById('adminPublish');
  if (!button) return;
  button.textContent = adminDirty ? 'Publish changes' : 'No unpublished changes';
  button.disabled = !adminDirty || publishing;
  button.classList.toggle('admin-btn-success', adminDirty);
}

function showGitHubConnectModal() {
  var overlay = document.createElement('div');
  overlay.className = 'admin-modal-overlay';
  overlay.innerHTML = '<div class="admin-modal" style="max-width:620px"><div class="admin-modal-header"><h2>Connect GitHub</h2><button class="admin-modal-close" id="githubClose">&times;</button></div><div class="admin-modal-body"><p style="color:var(--text-muted)">Use a fine-grained token restricted to this repository with Contents read/write. The token stays in memory and is never stored in the site.</p><div class="admin-field"><label>Repository</label><input class="admin-input" id="githubRepo" value="' + escHtml(adminGitHubRepo) + '"></div><div class="admin-field"><label>Branch</label><input class="admin-input" id="githubBranch" value="' + escHtml(adminGitHubBranch) + '"></div><div class="admin-field"><label>Fine-grained token</label><input class="admin-input" type="password" id="githubToken" autocomplete="off" spellcheck="false"></div></div><div class="admin-modal-footer"><button class="button button-secondary" id="githubCancel">Cancel</button><button class="button button-primary" id="githubConnectSave">Connect</button></div></div>';
  document.body.appendChild(overlay);
  function close() { overlay.remove(); }
  document.getElementById('githubClose').addEventListener('click', close);
  document.getElementById('githubCancel').addEventListener('click', close);
  document.getElementById('githubConnectSave').addEventListener('click', async function() {
    var token = document.getElementById('githubToken').value.trim();
    var repo = document.getElementById('githubRepo').value.trim();
    var branch = document.getElementById('githubBranch').value.trim();
    if (!token || !repo || !branch) { showToast('Repository, branch, and token are required.'); return; }
    this.disabled = true; this.textContent = 'Checking…';
    try {
      var response = await fetch('https://api.github.com/repos/' + repo, { headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + token, 'X-GitHub-Api-Version': '2022-11-28' } });
      if (!response.ok) throw new Error('GitHub connection failed (' + response.status + ')');
      adminGitHubToken = token; adminGitHubRepo = repo; adminGitHubBranch = branch;
      document.getElementById('adminConnect').textContent = 'GitHub connected';
      close(); showToast('GitHub connected for this browser tab.');
    } catch (error) { showToast(error.message); this.disabled = false; this.textContent = 'Connect'; }
  });
}

function initAdminPanel() {
  isDevMode = true;
  document.body.classList.add('dev-mode');
  renderProjects();
  var bar = document.createElement('div');
  bar.className = 'admin-bar';
  bar.innerHTML = '<div class="admin-bar-badge">Admin preview</div><div class="admin-bar-actions"><button class="admin-btn" id="adminConnect">Connect GitHub</button><button class="admin-btn" id="adminPublish">No unpublished changes</button><button class="admin-btn admin-btn-danger" id="adminExit">Exit admin</button></div>';
  document.body.appendChild(bar);
  updateAdminPublishState();
  document.getElementById('adminConnect').addEventListener('click', showGitHubConnectModal);
  document.getElementById('adminPublish').addEventListener('click', publishAdminChanges);
  document.getElementById('adminExit').addEventListener('click', function() {
    var url = new URL(window.location); url.searchParams.delete('admin'); window.location.href = url.toString();
  });
}

/* ============================================================
   SECTION EDITOR (page content)
   ============================================================ */
function renderSectionContent() {
  if (!pageContent) return;
  Object.keys(pageContent).forEach(function(key) {
    var el = document.getElementById(key);
    if (!el) return;
    var val = pageContent[key];
    if (el.tagName === 'IMG') {
      if (val) el.src = val;
    } else if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
      el.value = val;
    } else if (['P', 'H1', 'H2', 'H3', 'H4', 'SPAN', 'STRONG', 'BLOCKQUOTE', 'LI', 'DIV'].indexOf(el.tagName) !== -1) {
      el.innerHTML = val;
    }
  });
}

function openSectionEditor(sectionId) {
  var fields = [];
  var labels = [];
  var elements = document.querySelectorAll('#' + sectionId + ' [data-edit]');
  elements.forEach(function(el) {
    fields.push({ id: el.id, value: el.tagName === 'IMG' ? el.src : el.innerHTML });
    labels.push(el.getAttribute('data-label') || el.id);
  });
  if (fields.length === 0) { showToast('No editable fields in this section'); return; }
  var overlay = document.createElement('div');
  overlay.className = 'admin-modal-overlay';
  overlay.innerHTML = '<div class="admin-modal" style="max-width:700px;"><div class="admin-modal-header"><h2>Edit ' + sectionId.charAt(0).toUpperCase() + sectionId.slice(1) + '</h2><button class="admin-modal-close" id="secClose">&times;</button></div><div class="admin-modal-body">' +
    fields.map(function(f, i) {
      var isImg = document.getElementById(f.id) && document.getElementById(f.id).tagName === 'IMG';
      return '<div class="admin-field"><label>' + escHtml(labels[i]) + '</label>' +
        (isImg ? '<input class="admin-input" id="sec-' + f.id + '" value="' + escHtml(f.value) + '" placeholder="Image URL..."><br><input type="file" accept="image/*" id="sec-file-' + f.id + '" style="margin-top:6px;">' :
        '<textarea class="admin-input" id="sec-' + f.id + '" rows="4">' + escHtml(f.value) + '</textarea>') +
        '</div>';
    }).join('') +
    '</div><div class="admin-modal-footer"><button class="button button-secondary" id="secCancel">Cancel</button><button class="button button-primary" id="secSave">Save Changes</button></div></div>';
  document.body.appendChild(overlay);
  document.getElementById('secClose').addEventListener('click', function() { overlay.remove(); });
  document.getElementById('secCancel').addEventListener('click', function() { overlay.remove(); });
  overlay.addEventListener('click', function(e) { if (e.target === overlay) overlay.remove(); });
  fields.forEach(function(f) {
    var fileInput = document.getElementById('sec-file-' + f.id);
    if (fileInput) {
      fileInput.addEventListener('change', function(e) {
        var file = e.target.files[0];
        if (!file) return;
        var r = new FileReader();
        r.onload = function(ev) {
          openImageEditor(ev.target.result, function(edited) {
            document.getElementById('sec-' + f.id).value = edited;
          });
        };
        r.readAsDataURL(file);
      });
    }
  });
  document.getElementById('secSave').addEventListener('click', function() {
    fields.forEach(function(f) {
      var input = document.getElementById('sec-' + f.id);
      if (input) {
        pageContent[f.id] = input.value;
        var el = document.getElementById(f.id);
        if (el) {
          if (el.tagName === 'IMG') el.src = input.value;
          else el.innerHTML = input.value;
        }
      }
    });
    savePageContent(function() { showToast('Section updated'); });
    overlay.remove();
  });
}

function initSectionEditors() {
  document.querySelectorAll('[data-section]').forEach(function(section) {
    var btn = document.createElement('button');
    btn.className = 'section-edit-btn';
    btn.innerHTML = '\u270E';
    btn.title = 'Edit this section';
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      openSectionEditor(section.id);
    });
    section.style.position = 'relative';
    section.appendChild(btn);
  });
  // Image editors: images with data-edit inside sections get click-to-change in dev mode
  document.querySelectorAll('[data-section] img[data-edit]').forEach(function(img) {
    img.style.cursor = 'pointer';
    img.title = 'Click to change image';
    img.addEventListener('click', function(e) {
      e.stopPropagation();
      var input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.addEventListener('change', function(ev) {
        var file = ev.target.files[0];
        if (!file) return;
        var r = new FileReader();
        r.onload = function(event) {
          img.src = event.target.result;
          pageContent[img.id] = event.target.result;
          savePageContent();
        };
        r.readAsDataURL(file);
      });
      input.click();
    });
  });
}

/* ============================================================
   EDITOR MODAL
   ============================================================ */
function openEditor(projectId) {
  editingProjectId = projectId;
  var isNew = projectId === null;
  var proj = isNew ? { id: '', label: '', title: '', description: '', tags: [], categories: [], featured: false, hidden: true, approvalPending: true, status: 'Draft', statusTone: 'neutral', statusColor: '', images: [], coverSettings: { focusX: 50, focusY: 50, zoom: 1 }, rating: '', reviewTitle: '', reviewText: '', reviewDate: '', detail: { overview: '', objective: '', role: '', highlights: '', milestones: '', decisions: '', deliverables: '', challenges: '', results: '', technologies: '' } } : JSON.parse(JSON.stringify(getProject(projectId)));
  var coverSettings = normalizeCoverSettings(proj);
  var coverSource = coverOf(proj.images?.[0]);
  var overlay = document.createElement('div');
  overlay.className = 'admin-modal-overlay';

  var imagesHTML = renderImageListHTML(proj.images);
  overlay.innerHTML = '<div class="admin-modal"><div class="admin-modal-header"><h2>' + (isNew ? 'New Project' : 'Edit Project') + '</h2><button class="admin-modal-close" id="modalClose">&times;</button></div><div class="admin-modal-body">' +
    '<div class="admin-field"><label>Project ID</label><input class="admin-input" id="edit-id" value="' + escHtml(proj.id) + '" ' + (isNew ? '' : 'readonly style="opacity:0.6"') + '></div>' +
    '<div class="admin-field"><label>Category Label</label><input class="admin-input" id="edit-label" value="' + escHtml(proj.label) + '"></div>' +
    '<div class="admin-field"><label for="edit-repository">GitHub repository (name only, optional)</label><input class="admin-input" id="edit-repository" placeholder="pocketbench-pt01" value="' + escHtml(proj.repository || '') + '"></div>' +
    '<div class="admin-field"><label>Title</label><input class="admin-input" id="edit-title" value="' + escHtml(proj.title) + '"></div>' +
    '<div class="admin-field"><label>Description</label><textarea class="admin-input" id="edit-desc" rows="3">' + escHtml(proj.description) + '</textarea></div>' +
    '<div class="admin-field"><label>Tags</label><input class="admin-input" id="edit-tags" value="' + escHtml(proj.tags.join(', ')) + '"></div>' +
    '<div class="admin-field"><label>Homepage Filters</label><input class="admin-input" id="edit-categories" value="' + escHtml((proj.categories || []).join(', ')) + '" placeholder="PCB Design, Embedded Systems"></div>' +
    '<div class="admin-field"><label>Validation Status</label><input class="admin-input" id="edit-status" value="' + escHtml(proj.status || '') + '" placeholder="In Production - Bring-up Pending"></div>' +
    '<div class="admin-field"><label>Status Style</label><select class="admin-input" id="edit-status-tone"><option value="neutral"' + (proj.statusTone === 'neutral' ? ' selected' : '') + '>Gray - Complete / neutral</option><option value="production"' + (proj.statusTone === 'production' ? ' selected' : '') + '>Orange - In production</option><option value="prefab"' + (proj.statusTone === 'prefab' ? ' selected' : '') + '>Blue - Pre-fabrication</option><option value="progress"' + (proj.statusTone === 'progress' ? ' selected' : '') + '>Amber - In progress</option><option value="success"' + ((proj.statusTone === 'success' || proj.statusTone === 'validated') ? ' selected' : '') + '>Green - Validated / winner</option><option value="purple"' + (proj.statusTone === 'purple' ? ' selected' : '') + '>Purple - Featured milestone</option><option value="danger"' + (proj.statusTone === 'danger' ? ' selected' : '') + '>Red - Needs attention</option></select><div class="status-color-editor"><label for="edit-status-color">Custom color</label><input type="color" id="edit-status-color" value="' + (normalizeStatusColor(proj.statusColor) || presetStatusColor(proj.statusTone)) + '"><span class="status-color-preview" id="statusColorPreview">' + escHtml(proj.status || 'Project status') + '</span></div></div>' +
    '<div class="admin-check-grid"><label><input type="checkbox" id="edit-featured"' + (proj.featured ? ' checked' : '') + '> Featured case study</label><label><input type="checkbox" id="edit-hidden"' + (proj.hidden ? ' checked' : '') + '> Hide from public site</label><label><input type="checkbox" id="edit-approval"' + (proj.approvalPending ? ' checked' : '') + '> Publication approval pending</label></div>' +
    '<div class="admin-field"><label>Upwork Rating (leave blank if none)</label><input class="admin-input" id="edit-rating" value="' + escHtml(proj.rating || '') + '" placeholder="5.0"></div>' +
    '<div class="admin-field"><label>Review Project Title</label><input class="admin-input" id="edit-review-title" value="' + escHtml(proj.reviewTitle || '') + '"></div>' +
    '<div class="admin-field"><label>Review Date</label><input class="admin-input" id="edit-review-date" value="' + escHtml(proj.reviewDate || '') + '"></div>' +
    '<div class="admin-field"><label>Client Review</label><textarea class="admin-input" id="edit-review-text" rows="3">' + escHtml(proj.reviewText || '') + '</textarea></div>' +
    '<div class="admin-field"><label>Overview</label><textarea class="admin-input" id="edit-overview" rows="4">' + escHtml(proj.detail.overview) + '</textarea></div>' +
    '<div class="admin-field"><label>Project Objective</label><textarea class="admin-input" id="edit-objective" rows="3">' + escHtml(proj.detail.objective || '') + '</textarea></div>' +
    '<div class="admin-field"><label>My Role</label><textarea class="admin-input" id="edit-role" rows="4">' + escHtml(proj.detail.role) + '</textarea></div>' +
    '<div class="admin-field"><label>Technical Highlights</label><textarea class="admin-input" id="edit-highlights" rows="4">' + escHtml(proj.detail.highlights || '') + '</textarea></div>' +
    '<div class="admin-field"><label>Milestones &amp; Handoffs</label><textarea class="admin-input" id="edit-milestones" rows="6">' + escHtml(proj.detail.milestones || '') + '</textarea></div>' +
    '<div class="admin-field"><label>Engineering Decisions</label><textarea class="admin-input" id="edit-decisions" rows="5">' + escHtml(proj.detail.decisions || '') + '</textarea></div>' +
    '<div class="admin-field"><label>Selected Deliverables &amp; Evidence</label><textarea class="admin-input" id="edit-deliverables" rows="5">' + escHtml(proj.detail.deliverables || '') + '</textarea></div>' +
    '<div class="admin-field"><label>Challenges</label><textarea class="admin-input" id="edit-challenges" rows="4">' + escHtml(proj.detail.challenges || '') + '</textarea></div>' +
    '<div class="admin-field"><label>Results</label><textarea class="admin-input" id="edit-results" rows="3">' + escHtml(proj.detail.results || '') + '</textarea></div>' +
    '<div class="admin-field"><label>Technologies Used</label><input class="admin-input" id="edit-technologies" value="' + escHtml(proj.detail.technologies || '') + '"></div>' +
    '<div class="admin-field"><label>Images &amp; Videos</label><div class="image-sortable-list" id="imageSortableList">' + imagesHTML + '</div>' +
    '<div style="display:flex;gap:6px;margin:6px 0;flex-wrap:wrap;"><input class="admin-input" id="addImageUrl" placeholder="Image URL..." style="flex:2;min-width:120px;font-size:0.8rem;"><button class="admin-btn" id="addImageBtn">+ Image URL</button></div>' +
    '<div style="display:flex;gap:6px;margin:6px 0;flex-wrap:wrap;"><input class="admin-input" id="addVideoUrl" placeholder="Google Drive / YouTube URL..." style="flex:2;min-width:120px;font-size:0.8rem;"><button class="admin-btn" id="addVideoBtn">+ Video</button></div>' +
    '<div style="margin:6px 0;"><label class="admin-btn admin-btn-upload" for="fileInput">Upload Images</label><input type="file" id="fileInput" accept="image/*" multiple style="display:none;"></div>' +
    '</div>' +
    '<div class="admin-field"><label>Homepage Cover Framing</label><p style="color:var(--text-muted);font-size:0.8rem;margin:4px 0 8px;">Choose the cover with the star above, then adjust how it appears on the homepage.</p><div class="cover-adjust-preview"><img id="coverAdjustPreview" src="' + escHtml(coverSource) + '" alt="Homepage cover preview"></div><div class="cover-adjust-controls"><label>Horizontal <input type="range" id="coverFocusX" min="0" max="100" step="1" value="' + coverSettings.focusX + '"><span id="coverFocusXValue">' + coverSettings.focusX + '%</span></label><label>Vertical <input type="range" id="coverFocusY" min="0" max="100" step="1" value="' + coverSettings.focusY + '"><span id="coverFocusYValue">' + coverSettings.focusY + '%</span></label><label>Zoom <input type="range" id="coverZoom" min="1" max="2.5" step="0.05" value="' + coverSettings.zoom + '"><span id="coverZoomValue">' + coverSettings.zoom + '×</span></label></div></div>' +
    '<div class="admin-modal-footer">' + (isNew ? '' : '<button class="button button-danger" id="modalDelete">\u2716\u00a0Delete</button><button class="button button-secondary" id="modalDuplicate">Duplicate</button>') + '<button class="button button-secondary" id="modalCancel">Cancel</button><button class="button button-primary" id="modalSave">' + (isNew ? 'Create Project' : 'Save Changes') + '</button></div></div>';
  document.body.appendChild(overlay);

  document.getElementById('modalClose').addEventListener('click', closeModal);
  document.getElementById('modalCancel').addEventListener('click', closeModal);
  overlay.addEventListener('click', function(e) { if (e.target === overlay) closeModal(); });
  overlay.addEventListener('keydown', function(e) { if ((e.key === 'Enter') && (e.ctrlKey || e.metaKey)) { e.preventDefault(); saveEdit(isNew); } if (e.key === 'Escape') closeModal(); });
  document.getElementById('modalSave').addEventListener('click', function() { saveEdit(isNew); });
  var delBtn = document.getElementById('modalDelete');
  if (delBtn) delBtn.addEventListener('click', function() { var id = document.getElementById('edit-id').value.trim(); closeModal(); deleteProject(id); });
  var duplicateBtn = document.getElementById('modalDuplicate');
  if (duplicateBtn) duplicateBtn.addEventListener('click', function() { duplicateProject(projectId); });

  document.getElementById('addImageBtn').addEventListener('click', addMediaFromInput);
  document.getElementById('addImageUrl').addEventListener('keydown', function(e) { if (e.key === 'Enter') { e.preventDefault(); addMediaFromInput(); } });
  document.getElementById('addVideoBtn').addEventListener('click', function() {
    var input = document.getElementById('addVideoUrl');
    var url = input.value.trim();
    if (!url) { showToast('Paste a video URL first'); return; }
    var list = document.getElementById('imageSortableList');
    if (!list) return;
    var items = list.querySelectorAll('.image-sortable-item');
    list.insertAdjacentHTML('beforeend', makeMediaItemHTML({ src: url, alt: 'Video ' + (items.length + 1), type: 'video' }, items.length));
    input.value = '';
    reindexMediaItems(); wireMediaButtons();
  });
  document.getElementById('addVideoUrl').addEventListener('keydown', function(e) { if (e.key === 'Enter') { e.preventDefault(); document.getElementById('addVideoBtn').click(); } });

  var fileInput = document.getElementById('fileInput');
  if (fileInput) {
    fileInput.addEventListener('change', function(e) {
      var files = Array.from(e.target.files).filter(function(f) { return f.type.startsWith('image/'); });
      if (files.length === 0) { showToast('No image files found'); return; }
      var list = document.getElementById('imageSortableList');
      var items = list.querySelectorAll('.image-sortable-item');
      var startIdx = items.length;
      var loaded = 0;
      files.forEach(function(file, fi) {
        var reader = new FileReader();
        reader.onload = function(ev) {
          openImageEditor(ev.target.result, function(edited) {
            compressImage(edited, 1200, 1200, 0.82, function(compressed) {
              list.insertAdjacentHTML('beforeend', makeMediaItemHTML({ src: compressed, alt: file.name.replace(/\.[^.]+$/, ''), type: 'image' }, startIdx + fi));
              loaded++;
              if (loaded === files.length) { reindexMediaItems(); wireMediaButtons(); showToast('Added ' + files.length + ' image(s)'); }
            });
          });
        };
        reader.readAsDataURL(file);
      });
      e.target.value = '';
    });
  }

  wireMediaButtons();
  wireCoverControls();
  wireStatusColorControls();
}

function wireStatusColorControls() {
  var tone = document.getElementById('edit-status-tone');
  var color = document.getElementById('edit-status-color');
  var status = document.getElementById('edit-status');
  var preview = document.getElementById('statusColorPreview');
  if (!tone || !color || !status || !preview) return;
  var update = function(usePreset) {
    if (usePreset) color.value = presetStatusColor(tone.value);
    preview.textContent = status.value.trim() || 'Project status';
    preview.style.background = color.value;
    preview.style.color = statusTextColor(color.value);
  };
  tone.addEventListener('change', function() { update(true); });
  color.addEventListener('input', function() { update(false); });
  status.addEventListener('input', function() { update(false); });
  update(false);
}

function makeMediaItemHTML(media, index) {
  var isCover = index === 0;
  var type = media.type || detectMediaType(media.src);
  var label = media.src.length > 60 ? media.src.substring(0, 57) + '...' : media.src;
  var star = isCover ? '<span class="img-star is-cover">\u2605</span>' : '<span class="img-star" data-setcover="' + index + '">\u2606</span>';
  var badge = type === 'video' ? '<span class="img-video-badge">\u25B6</span>' : '';
  var thumb = !coverOf(media) ? '<div class="img-thumb img-thumb-video" style="width:48px;height:36px;background:#1e293b;display:flex;align-items:center;justify-content:center;flex-shrink:0;border-radius:4px;"><span style="color:#94a3b8;font-size:0.7rem;">\u25B6</span></div>' : '<img class="img-thumb" src="' + escHtml(coverOf(media)) + '" alt="" loading="lazy" onerror="this.style.display=\'none\'">';
  return '<div class="image-sortable-item" data-index="' + index + '" data-poster="' + escHtml(media.poster || '') + '" data-type="' + type + '">' + star + badge + thumb + '<input class="img-caption-input" type="text" value="' + escHtml(media.alt || '') + '" placeholder="Caption...">' +
    '<span class="img-url" title="' + escHtml(media.src) + '">' + escHtml(label) + '</span><button class="img-remove" title="Remove">&times;</button></div>';
}

function renderImageListHTML(images) {
  if (!images || images.length === 0) return '<div class="image-sortable-empty">No media yet. Add some above.</div>';
  return images.map(function(img, i) { return makeMediaItemHTML(img, i); }).join('');
}

function updateCoverPreviewSource() {
  var preview = document.getElementById('coverAdjustPreview');
  if (!preview) return;
  var media = getMediaItems()[0];
  if (!coverOf(media)) {
    preview.removeAttribute('src');
    preview.alt = 'Choose an image as the project cover';
    return;
  }
  preview.src = coverOf(media);
  preview.alt = media.alt || 'Homepage cover preview';
}

function wireCoverControls() {
  var preview = document.getElementById('coverAdjustPreview');
  var x = document.getElementById('coverFocusX');
  var y = document.getElementById('coverFocusY');
  var zoom = document.getElementById('coverZoom');
  if (!preview || !x || !y || !zoom) return;
  var update = function() {
    preview.style.objectPosition = x.value + '% ' + y.value + '%';
    preview.style.transform = 'scale(' + zoom.value + ')';
    preview.style.transformOrigin = x.value + '% ' + y.value + '%';
    document.getElementById('coverFocusXValue').textContent = x.value + '%';
    document.getElementById('coverFocusYValue').textContent = y.value + '%';
    document.getElementById('coverZoomValue').textContent = Number(zoom.value).toFixed(2).replace(/\.00$/, '') + '\u00D7';
  };
  x.addEventListener('input', update);
  y.addEventListener('input', update);
  zoom.addEventListener('input', update);
  update();
}

function wireMediaButtons() {
  document.querySelectorAll('#imageSortableList .img-remove').forEach(function(btn) {
    btn.addEventListener('click', function() {
      this.closest('.image-sortable-item').remove();
      reindexMediaItems();
    });
  });
  document.querySelectorAll('#imageSortableList .img-star[data-setcover]').forEach(function(star) {
    star.addEventListener('click', function() {
      var list = document.getElementById('imageSortableList');
      var item = this.closest('.image-sortable-item');
      list.insertBefore(item, list.firstChild);
      reindexMediaItems();
    });
  });
}

function reindexMediaItems() {
  var list = document.getElementById('imageSortableList');
  if (!list) return;
  var items = list.querySelectorAll('.image-sortable-item');
  items.forEach(function(item, i) {
    item.setAttribute('data-index', i);
    var star = item.querySelector('.img-star');
    if (i === 0) { star.className = 'img-star is-cover'; star.textContent = '\u2605'; star.removeAttribute('data-setcover'); }
    else { star.className = 'img-star'; star.textContent = '\u2606'; star.setAttribute('data-setcover', i); }
  });
  updateCoverPreviewSource();
}

function getMediaItems() {
  var items = document.querySelectorAll('#imageSortableList .image-sortable-item');
  var result = [];
  items.forEach(function(item) {
    var src = '';
    var urlEl = item.querySelector('.img-url');
    if (urlEl) src = urlEl.getAttribute('title') || urlEl.textContent.trim() || '';
    var captionInput = item.querySelector('.img-caption-input');
    var alt = captionInput ? captionInput.value.trim() : '';
    var type = item.getAttribute('data-type') || detectMediaType(src);
    if (src) result.push({src, alt, type, ...(item.dataset.poster ? {poster:item.dataset.poster} : {})});
  });
  return result;
}

function addMediaFromInput() {
  var input = document.getElementById('addImageUrl');
  var url = input.value.trim();
  if (!url) { showToast('Paste a URL first'); return; }
  var list = document.getElementById('imageSortableList');
  if (!list) return;
  var items = list.querySelectorAll('.image-sortable-item');
  var type = detectMediaType(url);
  list.insertAdjacentHTML('beforeend', makeMediaItemHTML({ src: url, alt: 'Media ' + (items.length + 1), type: type }, items.length));
  input.value = '';
  reindexMediaItems(); wireMediaButtons();
}

function saveEdit(isNew) {
  var id = document.getElementById('edit-id').value.trim();
  if (!id) { showToast('Please enter a Project ID'); return; }
  if (isNew && getProject(id)) { showToast('Project ID "' + id + '" already exists'); return; }
  var title = document.getElementById('edit-title').value.trim();
  if (!title) { showToast('Please enter a title'); return; }
  const repository = document.getElementById('edit-repository').value.trim();
  if (repository && !validRepository(repository)) { showToast('Enter the repository name only, without the GitHub URL'); return; }
  var images = getMediaItems();
  var previous = getProject(id);
  images.forEach(function(media) {
    var original = previous?.images.find(item=>item.src===media.src);
    if (original?.poster) media.poster = original.poster;
  });
  var data = {
    id: id,
    label: document.getElementById('edit-label') ? document.getElementById('edit-label').value.trim() : '',
    title: title,
    repository: repository,
    description: document.getElementById('edit-desc').value.trim(),
    tags: document.getElementById('edit-tags').value.trim().split(',').map(function(t) { return t.trim(); }).filter(Boolean),
    categories: document.getElementById('edit-categories').value.trim().split(',').map(function(t) { return t.trim(); }).filter(Boolean),
    featured: document.getElementById('edit-featured').checked,
    hidden: document.getElementById('edit-hidden').checked,
    approvalPending: document.getElementById('edit-approval').checked,
    status: document.getElementById('edit-status').value.trim(),
    statusTone: document.getElementById('edit-status-tone').value,
    statusColor: normalizeStatusColor(document.getElementById('edit-status-color').value),
    images: images,
    coverSettings: {
      focusX: Number(document.getElementById('coverFocusX').value),
      focusY: Number(document.getElementById('coverFocusY').value),
      zoom: Number(document.getElementById('coverZoom').value)
    },
    rating: document.getElementById('edit-rating').value.trim(),
    reviewTitle: document.getElementById('edit-review-title').value.trim(),
    reviewDate: document.getElementById('edit-review-date').value.trim(),
    reviewText: document.getElementById('edit-review-text').value.trim(),
    detail: {
      overview: document.getElementById('edit-overview').value.trim(),
      objective: document.getElementById('edit-objective').value.trim(),
      role: document.getElementById('edit-role').value.trim(),
      highlights: document.getElementById('edit-highlights').value.trim(),
      milestones: document.getElementById('edit-milestones').value.trim(),
      decisions: document.getElementById('edit-decisions').value.trim(),
      deliverables: document.getElementById('edit-deliverables').value.trim(),
      challenges: document.getElementById('edit-challenges').value.trim(),
      results: document.getElementById('edit-results').value.trim(),
      technologies: document.getElementById('edit-technologies').value.trim()
    }
  };
  if (isNew) {
    projects.push(data);
  } else {
    var proj = getProject(editingProjectId);
    if (proj) {
      proj.label = data.label;
      proj.title = data.title;
      proj.repository = data.repository;
      proj.description = data.description;
      proj.tags = data.tags;
      proj.categories = data.categories;
      proj.featured = data.featured;
      proj.hidden = data.hidden;
      proj.approvalPending = data.approvalPending;
      proj.status = data.status;
      proj.statusTone = data.statusTone;
      proj.statusColor = data.statusColor;
      proj.images = data.images;
      proj.coverSettings = data.coverSettings;
      proj.rating = data.rating;
      proj.reviewTitle = data.reviewTitle;
      proj.reviewDate = data.reviewDate;
      proj.reviewText = data.reviewText;
      proj.detail = data.detail;
    }
  }
  saveData(function(err) {
    if (err) { showToast('Save error: ' + err); return; }
    closeModal();
    renderProjects();
    showToast((isNew ? 'Project created' : 'Project saved') + ' (' + images.length + ' media items)');
  });
}

function duplicateProject(projectId) {
  var original = getProject(projectId);
  if (!original) return;
  var clone = JSON.parse(JSON.stringify(original));
  var base = original.id + '-copy';
  var nextId = base;
  var suffix = 2;
  while (getProject(nextId)) { nextId = base + '-' + suffix++; }
  clone.id = nextId;
  clone.repository = '';
  clone.title = original.title + ' (Copy)';
  clone.featured = false;
  clone.hidden = true;
  clone.approvalPending = true;
  clone.status = 'Draft';
  clone.statusTone = 'neutral';
  clone.statusColor = '';
  var index = projects.findIndex(function(project) { return project.id === projectId; });
  projects.splice(index + 1, 0, clone);
  saveData(function() {
    closeModal();
    renderProjects();
    openEditor(nextId);
    showToast('Draft copy created. It is hidden until you publish it.');
  });
}

function closeModal() {
  var overlay = document.querySelector('.admin-modal-overlay');
  if (overlay) overlay.remove();
  editingProjectId = null;
}

/* ============================================================
   PROJECT DETAIL PAGE
   ============================================================ */
function renderProjectDetail() {
  var params = new URLSearchParams(window.location.search);
  var id = params.get('id');

  var proj = getProject(id);
  if (!proj || proj.hidden || proj.approvalPending) {
    document.title = 'Project unavailable | Seif Aldeen Saeed';
    document.querySelector('main').innerHTML = '<section class="project-header"><a class="back-link" href="index.html#work">← View projects</a><h1>Project unavailable</h1></section>';
    return;
  }
  document.body.dataset.projectId = proj.id;
  document.getElementById('caseSummary').textContent = proj.description;
  document.querySelector('.case-viewer').hidden = !proj.images.length;
  document.title = proj.title + ' | Seif Aldeen Saeed';

  var siteUrl = 'https://seif-aldeen.github.io/';
  var absoluteUrl = function(path) { try { return new URL(path, siteUrl).href; } catch (_) { return path; } };
  var setMeta = function(selector, attribute, value) {
    var meta = document.querySelector(selector);
    if (meta) meta.setAttribute(attribute, value);
  };
  var metaDescription = (proj.description || proj.detail.overview || '').slice(0, 158);
  setMeta('meta[name="description"]', 'content', metaDescription);
  setMeta('meta[property="og:title"]', 'content', document.title);
  setMeta('meta[property="og:description"]', 'content', metaDescription);
  var previewImage = proj.images.find(coverOf);
  if (previewImage) {
    setMeta('meta[property="og:image"]', 'content', absoluteUrl(coverOf(previewImage)));
    setMeta('meta[property="og:image:alt"]', 'content', previewImage.alt || proj.title);
  }
  var canonical = siteUrl + 'project.html?id=' + encodeURIComponent(proj.id);
  setMeta('link[rel="canonical"]', 'href', canonical);
  setMeta('meta[property="og:url"]', 'content', canonical);
  var oldSchema = document.getElementById('projectSchema');
  if (oldSchema) oldSchema.remove();
  var schema = document.createElement('script');
  schema.type = 'application/ld+json';
  schema.id = 'projectSchema';
  schema.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: proj.title,
    description: metaDescription,
    creator: { '@type': 'Person', name: 'Seif Aldeen Saeed', url: siteUrl },
    image: proj.images.map(coverOf).filter(Boolean).slice(0,6).map(absoluteUrl),
    keywords: proj.tags.join(', '),
    url: canonical
  });
  document.head.appendChild(schema);

  var headerEl = document.querySelector('.project-header h1');
  var labelEl = document.querySelector('.project-header .card-label');
  var tagsEl = document.querySelector('.project-header .tag-list');
  if (headerEl) headerEl.textContent = proj.title;
  if (labelEl) labelEl.textContent = proj.label;
  if (tagsEl) tagsEl.innerHTML = proj.tags.map(function(t) { return '<li>' + escHtml(t) + '</li>'; }).join('');
  var statusDetail = document.getElementById('projectStatusDetail');
  if (statusDetail) statusDetail.innerHTML = proj.status ? statusBadgeHtml(proj) : '';
  setProjectActions(document.querySelector('.project-header'), proj);
  var ratingDetail = document.getElementById('projectRatingDetail');
  if (ratingDetail) {
    ratingDetail.hidden = !proj.rating;
    ratingDetail.innerHTML = proj.rating ? '<strong>\u2605 ' + escHtml(proj.rating) + ' / 5</strong> \u00B7 Upwork client review' : '';
  }

  var mediaContainer = document.querySelector('.media-container');
  var leadCaption = document.getElementById('leadMediaCaption');
  function setHeroMedia(index) {
    if (!mediaContainer || !proj.images[index]) return;
    var media = proj.images[index];
    if (leadCaption) leadCaption.textContent = media.alt || '';
    var type = media.type || detectMediaType(media.src);
    mediaContainer.innerHTML = '';
    if (type === 'video') {
      var embed = getEmbedUrl(media.src);
      if (/^https:\/\/drive\.google\.com\/file\/d\/[a-zA-Z0-9_-]+\/preview$/.test(embed)) {
        var player = document.createElement('iframe');
        player.title = media.alt || 'Project video';
        player.src = embed;
        player.allowFullscreen = true;
        player.allow = 'fullscreen';
        player.referrerPolicy = 'no-referrer';
        mediaContainer.appendChild(player);
      } else if (/\.(mp4|webm|mov)(?:[?#]|$)/i.test(media.src)) {
        var player = document.createElement('video');
        player.src = media.src;
        player.controls = true;
        player.playsInline = true;
        player.preload = 'none'; if (media.poster) player.poster = media.poster;
        player.setAttribute('aria-label',media.alt || proj.title);
        mediaContainer.appendChild(player);
      }
      if (/^https?:/i.test(media.src)) {
        var external = document.createElement('a');
        external.textContent = 'Open video in a new tab ↗';
        external.href = media.src;
        external.target = '_blank';
        external.rel = 'noopener noreferrer';
        mediaContainer.appendChild(external);
      }
    } else {
      var heroImg = document.createElement('img');
      heroImg.src = media.src;
      heroImg.alt = media.alt || proj.title;
      heroImg.decoding = 'async';
      heroImg.tabIndex = 0;
      heroImg.setAttribute('role','button');
      heroImg.addEventListener('keydown',function(e){
        if(e.key === 'Enter' || e.key === ' '){e.preventDefault();openLightbox(index);}
      });
      heroImg.addEventListener('click', function() { openLightbox(index); });
      mediaContainer.appendChild(heroImg);
    }
    document.querySelectorAll('.gallery-thumb').forEach(function(button, buttonIndex) { button.classList.toggle('is-active', buttonIndex === index); button.setAttribute('aria-pressed', String(buttonIndex===index)); });
  }
  function showMedia(index) {
    setHeroMedia(index);
    mediaContainer.scrollIntoView({block:'center',behavior:'instant'});
    mediaContainer.querySelector('iframe,video,a')?.focus({preventScroll:true});
  }
  var demo = proj.images.findIndex(function(item){ return item.type === 'video'; });
  document.querySelector('.project-demo')?.remove();
  if (demo >= 0 && !(demo===0 && proj.images[0].poster)) {
    var play = document.createElement('button');
    play.className = 'project-demo';
    play.type = 'button';
    play.textContent = '▶  Watch demo';
    play.addEventListener('click', function(){ showMedia(demo); });
    document.querySelector('.project-header').appendChild(play);
  }
  if (demo === 0 && proj.images[0].poster) {
    const media=proj.images[0];
    const start=document.createElement('button');
    start.type='button';
    start.className='poster-launch';
    const photo=new Image();
    photo.src=media.poster;
    photo.alt=proj.title;
    const label=document.createElement('span');
    label.textContent='▶  Watch full demo';
    start.append(photo,label);
    start.onclick=()=>showMedia(0);
    mediaContainer.replaceChildren(start);
    if (leadCaption) leadCaption.textContent=media.alt;
    if (/^https:\/\//.test(media.src)) {
      const direct=document.createElement('a');
      direct.href=media.src;
      direct.target='_blank';
      direct.rel='noopener noreferrer';
      direct.textContent='Open video in a new tab ↗';
      mediaContainer.append(direct);
    }
  } else if (proj.images.length) setHeroMedia(0);
  else if (mediaContainer) {
    mediaContainer.remove();
    if (leadCaption) leadCaption.remove();
  }
  if (proj.images.length < 2) {
    document.querySelectorAll('#case-gallery, a[href="#case-gallery"]').forEach(function(el) { el.remove(); });
  }

  var thumbnails = document.getElementById('galleryThumbnails');
  if (thumbnails) {
    thumbnails.innerHTML = '';
    proj.images.forEach(function(media, index) {
      var type = media.type || detectMediaType(media.src);
      var button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-pressed',String(index===0));
      button.className = 'gallery-thumb' + (index === 0 ? ' is-active' : '');
      button.setAttribute('aria-label', (type === 'video' ? 'Play ' : 'Show ') + (media.alt || ('media ' + (index + 1))));
      if (media.poster) button.style.backgroundImage = 'url(' + JSON.stringify(media.poster) + ')';
      if (type === 'video') button.innerHTML = '<span class="gallery-thumb-video">\u25B6</span>';
      else button.innerHTML = '<img src="' + escHtml(media.src) + '" alt="" loading="lazy">';
      button.addEventListener('click', function() { showMedia(index); });
      thumbnails.appendChild(button);
    });
    thumbnails.hidden = proj.images.length < 2;
  }

  var overviewEl = document.getElementById('detailOverview');
  if (proj.detail.overview === proj.description) {
    document.getElementById('case-overview').hidden = true;
    document.querySelector('a[href="#case-overview"]').hidden = true;
  }
  if (overviewEl) overviewEl.textContent = proj.detail.overview || 'No overview provided yet.';
  var objectiveEl = document.getElementById('detailObjective');
  if (objectiveEl) objectiveEl.textContent = proj.detail.objective || proj.description || 'No objective provided yet.';
  var roleEl = document.getElementById('detailRole');
  if (roleEl) roleEl.textContent = proj.detail.role || 'No details provided yet.';

  renderDetailSection('detailHighlights', 'Technical Highlights', proj.detail.highlights, true);
  renderDetailSection('detailMilestones', 'Milestones & Handoffs', proj.detail.milestones, true);
  renderDetailSection('detailDecisions', 'Engineering Decisions', proj.detail.decisions, true);
  renderDetailSection('detailDeliverables', 'Selected Deliverables & Evidence', proj.detail.deliverables, true);
  renderDetailSection('detailChallenges', 'Challenges & Problem Solving', proj.detail.challenges);
  renderDetailSection('detailResults', 'Current Stage & Validation', proj.detail.results);
  var clientFeedback = document.getElementById('detailClientFeedback');
  if (clientFeedback) {
    if (!proj.reviewText && !proj.rating) {
      clientFeedback.style.display = 'none';
    } else {
      clientFeedback.style.display = '';
      var feedbackBody = clientFeedback.querySelector('.detail-body');
      feedbackBody.innerHTML = '<div class="client-review-card"><div class="review-meta"><strong>\u2605 ' + escHtml(proj.rating || 'Client review') + '</strong>' + (proj.reviewTitle ? ' \u00B7 ' + escHtml(proj.reviewTitle) : '') + (proj.reviewDate ? '<br>' + escHtml(proj.reviewDate) : '') + '</div><p>' + escHtml(proj.reviewText || '') + '</p></div>';
    }
  }
  renderDetailSection('detailTechnologies', 'Technologies Used', proj.detail.technologies);

  var gallery = document.getElementById('photoGallery');
  if (gallery) {
    gallery.innerHTML = '';
    proj.images.forEach(function(media, i) {
      if (i === 0 || (proj.id==='cm4-carrier' && /\/(original-front|original-rear|carrier-bottom)\.webp$/.test(media.src))) return;
      var type = media.type || detectMediaType(media.src);
      var figure = document.createElement('figure');
      figure.className = 'gallery-figure';
      figure.dataset.mediaIndex = i;
      if (type === 'video') {
        var videoCard = document.createElement('div');
        videoCard.className = 'gallery-video-card';
        if (media.poster) videoCard.style.backgroundImage = 'linear-gradient(#03102222,#031022bb),url(' + JSON.stringify(media.poster) + ')';
        videoCard.innerHTML = '<span>\u25B6</span><strong>Play video</strong><small>' + (media.src.startsWith('assets/') ? 'Silent preview' : 'Google Drive') + '</small>';
        figure.appendChild(videoCard);
      } else {
        var el = document.createElement('img');
        el.src = media.src;
        el.alt = media.alt || 'Project image ' + i;
        el.loading = 'lazy';
        figure.appendChild(el);
      }
      var caption = document.createElement('figcaption');
      caption.className = 'gallery-caption';
      caption.textContent = media.alt || (type === 'video' ? 'Video ' + i : 'Image ' + i);
      figure.appendChild(caption);
      gallery.appendChild(figure);
    });
    if (proj.images.length <= 1) gallery.innerHTML = '<p style="color:var(--text-muted);grid-column:1/-1;">No additional media yet.</p>';
  }

  lightboxImages = proj.images;
  const comparison = document.getElementById('board-comparison');
  if (comparison) comparison.remove();
  if (proj.id === 'cm4-carrier') {
    const pair = ['original-front.webp','carrier-top.webp','original-rear.webp','carrier-bottom.webp'].map(name=>proj.images.findIndex(m=>m.src.endsWith('/'+name)));
    if (pair.every(i=>i>=0)) {
      const section = document.createElement('section');
      section.id = 'board-comparison';
      section.innerHTML = '<h2>From reference hardware to KiCad</h2><p>Compare the mounting holes, edge cutout and terminal blocks on the original board with my four-layer redesign.</p><div class="comparison-pair"></div>';
      pair.forEach((idx,i)=>{
        const btn = document.createElement('button');
        btn.type = 'button';
        const img = document.createElement('img');
        img.src = proj.images[idx].src;
        img.alt = proj.images[idx].alt;
        img.loading = 'lazy';
        const caption = document.createElement('span');
        caption.textContent = ['Front · Original hardware','Front · KiCad reconstruction','Rear · Original hardware','Rear · KiCad reconstruction'][i];
        btn.append(img,caption);
        btn.addEventListener('click',()=>openLightbox(idx));
        section.lastElementChild.appendChild(btn);
      });
      document.getElementById('case-overview').after(section);
    }
  }

  if (gallery) {
    gallery.querySelectorAll('.gallery-figure').forEach(function(fig) {
      fig.style.cursor = 'pointer';
      fig.tabIndex = 0;
      fig.setAttribute('role','button');
      fig.addEventListener('keydown',function(e){
        if(e.key === 'Enter' || e.key === ' '){e.preventDefault();fig.click();}
      });
      fig.addEventListener('click', function() {
        var idx = Number(fig.dataset.mediaIndex);
        var item = lightboxImages[idx];
        if (!item) return;
        var itemType = item.type || detectMediaType(item.src);
        if (itemType === 'video') showMedia(idx);
        else openLightbox(idx);
      });
    });
  }

  var visibleProjects = projects.filter(function(project) { return !project.hidden && !project.approvalPending; });
  var currentIndex = visibleProjects.findIndex(function(project) { return project.id === proj.id; });
  var prev = currentIndex > 0 ? visibleProjects[currentIndex - 1] : null;
  var next = currentIndex >= 0 && currentIndex < visibleProjects.length - 1 ? visibleProjects[currentIndex + 1] : null;
  var prevLink = document.getElementById('prevProjectLink');
  var nextLink = document.getElementById('nextProjectLink');
  if (prevLink) { prevLink.hidden = !prev; if (prev) { prevLink.href = 'project.html?id=' + encodeURIComponent(prev.id); prevLink.innerHTML = '<small>\u2190 Previous</small><strong>' + escHtml(prev.title) + '</strong>'; } }
  if (nextLink) { nextLink.hidden = !next; if (next) { nextLink.href = 'project.html?id=' + encodeURIComponent(next.id); nextLink.innerHTML = '<small>Next \u2192</small><strong>' + escHtml(next.title) + '</strong>'; } }

  if (isDevMode) {
    var header = document.querySelector('.project-header');
    if (header && !document.getElementById('detailEditBtn')) {
      var editBtn = document.createElement('div');
      editBtn.style.cssText = 'margin-top:20px;';
      editBtn.innerHTML = '<button class="admin-btn" id="detailEditBtn" style="padding:8px 20px;font-size:0.9rem;">\u270E\u00a0Edit This Project</button>';
      header.appendChild(editBtn);
      document.getElementById('detailEditBtn').addEventListener('click', function() { openEditor(id); });
    }
  }
}

function renderDetailSection(id, label, content, isList) {
  var container = document.getElementById(id);
  if (!container) return;
  var sectionLink = document.querySelector('.case-study-nav a[href="#' + id + '"]');
  if (sectionLink) sectionLink.hidden = !content || !content.trim();
  if (!content || !content.trim()) { container.style.display = 'none'; return; }
  container.style.display = '';
  var heading = container.querySelector('h2');
  if (heading) heading.textContent = label;
  var body = container.querySelector('.detail-body');
  if (!body) return;
  if (isList) {
    var lines = content.replace(/\r\n/g, '\n').split('\n').filter(Boolean);
    body.innerHTML = '<ul class="detail-list">' + lines.map(function(l) { return '<li>' + escHtml(l.trim()) + '</li>'; }).join('') + '</ul>';
  } else {
    body.textContent = content;
  }
}

/* ============================================================
   LIGHTBOX
   ============================================================ */
let lastMediaFocus;
function openLightbox(index) {
  lastMediaFocus = document.activeElement;
  lightboxIndex = index;
  var overlay = document.getElementById('lightbox');
  var img = document.getElementById('lightboxImg');
  var counter = document.getElementById('lightboxCounter');
  if (!overlay || !img) return;
  if (lightboxImages.length === 0) return;
  var item = lightboxImages[index];
  var itemType = item.type || detectMediaType(item.src);
  if (itemType === 'video') { window.open(item.src, '_blank'); return; }
  overlay.classList.add('open');
  updatePhoto();
  document.querySelector('.case-bar').inert=true;
  document.body.style.overflow = 'hidden';
  document.querySelector('main').inert = true;
  document.getElementById('lightboxClose').focus();
}

function closeLightbox() {
  var overlay = document.getElementById('lightbox');
  if (!overlay) return;
  overlay.classList.remove('open');
  document.querySelector('.case-bar').inert=false;
  document.querySelector('main').inert = false;
  if (lastMediaFocus) lastMediaFocus.focus({preventScroll:true});
  document.body.style.overflow = '';
}

function findImageIndex(start, dir) {
  var len = lightboxImages.length;
  for (var i = 1; i < len; i++) {
    var idx = (start + dir * i + len) % len;
    var t = lightboxImages[idx].type || detectMediaType(lightboxImages[idx].src);
    if (t !== 'video') return idx;
  }
  return -1;
}

function stepPhoto(direction) {
  const next=findImageIndex(lightboxIndex,direction);
  if(next<0)return;
  lightboxIndex=next;
  updatePhoto();
}
function lightboxPrev(){stepPhoto(-1)}
function lightboxNext(){stepPhoto(1)}

function initUtilities() {
  document.querySelectorAll('[data-copy]').forEach(button=>{
    const original = button.textContent;
    if (button.dataset.copy==='project' && location.protocol==='file:') button.textContent='Copy local link';
    const label = button.textContent;
    let reset;
    button.setAttribute('aria-live','polite');
    button.onclick = async()=>{
      const value = button.dataset.copy==='email' ? document.querySelector('a[href^="mailto:"]').href.slice(7).split('?')[0] : location.href.split('#')[0];
      try {
        await navigator.clipboard.writeText(value);
        button.textContent='Copied ✓';
        clearTimeout(reset);
        reset=setTimeout(()=>button.textContent=label,2000);
      } catch { window.prompt(original,value); }
    };
  });
  const links = [...document.querySelectorAll('#nav a')];
  const menu = document.querySelector('#nav');
  if (menu) document.addEventListener('click',event=>{
    if(menu.classList.contains('open')&&!event.target.closest('#nav,#hamburger')) document.getElementById('hamburger').click();
  });
  if (!links.length) return;
  const update=()=>{
    const current=window.scrollY+innerHeight>=document.documentElement.scrollHeight-4 ? links.at(-1) : links.filter(link=>document.querySelector(link.hash)?.getBoundingClientRect().top<=innerHeight*.32).pop();
    links.forEach(link=>{
      if (link===current) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  };
  update();
  window.addEventListener('scroll',update,{passive:true});
}

function setPhotoZoom(zoom) {
  const box=document.getElementById('lightbox');
  const button=document.getElementById('zoomPhoto');
  box.classList.toggle('zoomed',zoom);
  button.setAttribute('aria-pressed',String(zoom));
  button.textContent=zoom?'Fit image':'Zoom in';
  const area=box.querySelector('.lightbox-content');
  area.scrollLeft=(area.scrollWidth-area.clientWidth)/2;
  area.scrollTop=(area.scrollHeight-area.clientHeight)/2;
}
function updatePhoto() {
  const media=lightboxImages[lightboxIndex];
  const img=document.getElementById('lightboxImg');
  const photos=lightboxImages.filter(i=>(i.type||detectMediaType(i.src))!=='video');
  img.onload=()=>setPhotoZoom(false);
  img.src=media.src;
  img.alt=media.alt||'';
  document.getElementById('photoCaption').textContent=img.alt;
  document.getElementById('lightboxCounter').textContent=(photos.indexOf(media)+1)+' / '+photos.length;
  document.querySelectorAll('.lightbox-nav').forEach(el=>el.hidden=photos.length<2);
  setPhotoZoom(false);
}

function initLightboxUI() {
  var overlay = document.getElementById('lightbox');
  var closeBtn = document.getElementById('lightboxClose');
  var prevBtn = document.getElementById('lightboxPrev');
  var nextBtn = document.getElementById('lightboxNext');
  if (!overlay) return;
  const zoom=()=>setPhotoZoom(!overlay.classList.contains('zoomed'));
  document.getElementById('zoomPhoto').onclick=zoom;
  document.getElementById('lightboxImg').onclick=zoom;
  const area=overlay.querySelector('.lightbox-content');
  let touch;
  area.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
  area.addEventListener('touchend',e=>{
    if(!touch||overlay.classList.contains('zoomed'))return;
    const dx=e.changedTouches[0].clientX-touch.clientX;
    const dy=e.changedTouches[0].clientY-touch.clientY;
    if(Math.abs(dx)>56&&Math.abs(dx)>2*Math.abs(dy))stepPhoto(dx>0?-1:1);
    touch=null;
  });
  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  if (prevBtn) prevBtn.addEventListener('click', lightboxPrev);
  if (nextBtn) nextBtn.addEventListener('click', lightboxNext);
  overlay.addEventListener('click', function(e) { if (e.target === overlay) closeLightbox(); });
  document.addEventListener('keydown', function(e) {
    if (!overlay.classList.contains('open')) return;
    if(e.key==='Tab'){
      const items=[...overlay.querySelectorAll('button:not([hidden])')];
      e.preventDefault();
      items[(items.indexOf(document.activeElement)+(e.shiftKey?-1:1)+items.length)%items.length].focus();
    }
    if (e.key === 'Escape') closeLightbox();
    if(overlay.classList.contains('zoomed') && e.key.startsWith('Arrow')){
      e.preventDefault();
      area.scrollBy({left:({ArrowLeft:-80,ArrowRight:80})[e.key]||0,top:({ArrowUp:-80,ArrowDown:80})[e.key]||0});
      return;
    }
    if (e.key === 'ArrowLeft') lightboxPrev();
    if (e.key === 'ArrowRight') lightboxNext();
  });
}

function initScrollProgress() {
  var bar = document.getElementById('scrollProgress');
  if (!bar) return;
  window.addEventListener('scroll', function() {
    var scrollTop = window.scrollY;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (docHeight > 0 ? (scrollTop / docHeight) * 100 : 0) + '%';
  });
}

/* Interactive hardware views. Only use media still listed in the public project. */
const hardwareViews = {
  pocketbench: {
    name: 'PocketBench', action: 'Explore the assembly', heading: 'Inside PocketBench PT01',
    files: ['enclosure.webp','pt01-top.webp','rear-shell.webp'], render: pocketView
  },
  'cm4-carrier': {
    name: 'CM4 carrier', action: 'Compare the boards', heading: 'From hardware to KiCad',
    files: ['original-front.webp','carrier-layout.webp','carrier-top.webp'], render: carrierView
  },
  apex: {
    name: 'APEX', action: 'Try the dashboard', heading: 'APEX dashboard simulator',
    files: ['dashboard.png','engine.png','faults.png'], render: dashView
  }
};

function viewMedia(id) {
  const project = getProject(id);
  if (!hardwareViews[id] || !project || project.hidden || project.approvalPending || isDevMode) return null;
  const media = hardwareViews[id].files.map(file =>
    project.images.find(image => image.src === 'assets/projects/' + id + '/' + file));
  return media.every(Boolean) ? media : null;
}

// Share the selected cover only, so unrelated cards never fly across the page.
function prepareProjectTransition(event) {
  if (!event.viewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.querySelector('.hw-dialog[open]') || isDevMode) return;
  const entry = event.activation?.entry || window.navigation?.activation?.from;
  if (!entry?.url) return;
  const other = new URL(entry.url);
  const id = document.body?.dataset.projectId || other.searchParams.get('id');
  if (!id || other.origin!==location.origin || other.searchParams.has('admin')) return;
  const cover = document.body.dataset.projectId
    ? document.querySelector('.case-viewer .media-container')
    : document.querySelector('.work-card[data-project-id="' + CSS.escape(id) + '"] .project-cover-shell');
  if (!cover || cover.hidden) return;
  const rect = cover.getBoundingClientRect();
  if (!rect.height || rect.bottom<0 || rect.top>innerHeight) return;
  cover.style.viewTransitionName = 'selected-hardware';
  const cleanup = () => cover.style.removeProperty('view-transition-name');
  event.viewTransition.finished.then(cleanup,cleanup);
}
window.addEventListener('pageswap',prepareProjectTransition);
window.addEventListener('pagereveal',prepareProjectTransition);

function validRepository(name) {
  return typeof name === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,99}$/.test(name);
}

function setProjectActions(container, project) {
  container.querySelector('.project-actions')?.remove();
  const actions = document.createElement('div');
  actions.className = 'project-actions';
  if (viewMedia(project.id)) actions.append(demoLaunch(project.id));
  if (validRepository(project.repository)) {
    const anchor = document.createElement('a');
    anchor.href = 'https://github.com/seif-aldeen/' + project.repository;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.className = 'repo-link';
    anchor.setAttribute('aria-label', 'View ' + project.title + ' on GitHub');
    anchor.innerHTML = 'View on GitHub <span aria-hidden="true">↗</span>';
    actions.append(anchor);
  }
  if (actions.childElementCount) container.append(actions);
}

function demoLaunch(id, label) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'demo-launch';
  button.setAttribute('aria-haspopup','dialog');
  button.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 2 1 8l11 6 11-6zM2 12l10 5.6L22 12M2 16.5 12 22l10-5.5"/></svg>';
  button.append(label || hardwareViews[id].action);
  button.onclick = () => openHardwareView(id);
  return button;
}

function openHardwareView(startId) {
  if (!viewMedia(startId) || document.querySelector('.hw-dialog')) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'hw-dialog';
  dialog.setAttribute('aria-labelledby','hw-title');
  dialog.innerHTML = '<div class="hw-inner"><div class="hw-top"><div class="hw-options" role="group" aria-label="Interactive projects"></div><button type="button" class="hw-close" aria-label="Close interactive view" autofocus>×</button></div><div class="hw-content"><h2 id="hw-title"></h2><div class="hw-demo"></div><div class="hw-footer"><p aria-live="polite"></p><a></a></div></div></div>';
  const tabs = dialog.querySelector('.hw-options');
  const stage = dialog.querySelector('.hw-demo');
  const note = dialog.querySelector('p');
  const link = dialog.querySelector('a');
  const select = id => {
    const media = viewMedia(id);
    if (!media) return;
    const config = hardwareViews[id];
    dialog.dataset.view = id;
    dialog.querySelector('h2').textContent = config.heading;
    for (const button of tabs.children) button.setAttribute('aria-pressed',String(button.dataset.id === id));
    const here = document.body.dataset.projectId === id;
    link.textContent = here ? 'Back to project' : 'View case study ↗';
    link.href = 'project.html?id=' + id;
    link.onclick = here ? e => {e.preventDefault(); dialog.close();} : null;
    stage.replaceChildren();
    config.render(stage,media,note);
    dialog.scrollTop = 0;
  };
  Object.keys(hardwareViews).filter(viewMedia).forEach(id => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.textContent = hardwareViews[id].name;
    tab.dataset.id = id;
    tab.onclick = () => select(id);
    tabs.append(tab);
  });
  select(startId);
  dialog.querySelector('.hw-close').onclick = () => dialog.close();
  dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
  dialog.onclose = () => {
    dialog.remove();
    document.dispatchEvent(new Event('hardwareviewchange'));
  };
  document.body.append(dialog);
  dialog.showModal();
  document.dispatchEvent(new Event('hardwareviewchange'));
}

function viewChoices(stage,labels,initial,onPick) {
  const bar = document.createElement('div');
  bar.className = 'hw-choices';
  const choose = index => {
    [...bar.children].forEach((btn,i) => btn.setAttribute('aria-pressed',String(i===index)));
    onPick(index);
  };
  labels.forEach((label,i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.onclick = () => choose(i);
    bar.append(button);
  });
  stage.append(bar);
  choose(initial);
  return choose;
}

function pocketView(stage,media,note) {
  const stack = document.createElement('div');
  stack.className = 'hw-stack';
  const parts = ['Front panel','PCB','Rear shell'];
  const captions = [
    'Design study · Separate CAD and PCB views. Select a part to inspect it. Assembly and calibration are pending.',
    'Front panel CAD · The display, rotary dial and controls share one face so the tester can be used on the bench.',
    'KiCad 3D view · The board brings the servo, RC input and serial interfaces to the edge of the tester.',
    'Rear shell CAD · The internal supports locate the board inside the enclosure. Physical fit still needs checking.'
  ];
  media.forEach((item,i) => {
    const card = document.createElement('button');
    card.className = 'hw-part';
    card.type = 'button';
    card.setAttribute('aria-label','Inspect '+parts[i]);
    const image = new Image();
    image.src = item.src;
    image.alt = item.alt;
    const name = document.createElement('span');
    name.textContent = '0' + (i+1) + '  /  ' + parts[i];
    card.append(image,name);
    card.onclick = () => choose(stack.dataset.part === String(i+1) ? 0 : i+1);
    stack.append(card);
  });
  stage.append(stack);
  const choose = viewChoices(stage,['All parts',...parts],0,i => {
    stack.dataset.part = i;
    [...stack.children].forEach((card,k) => {
      card.inert = i!==0 && k!==i-1;
      card.setAttribute('aria-label',i===0?'Inspect '+parts[k]:'Show all parts');
    });
    note.textContent = captions[i];
  });
}

function carrierView(stage,media,note) {
  stage.innerHTML = '<div class="hw-board"><div class="hw-split"><img class="hw-original"><img class="hw-layer"><span class="hw-handle" aria-hidden="true">‹ ›</span><input class="hw-wipe" type="range" min="0" max="100" value="48" aria-label="Reveal original board"></div></div>';
  const split = stage.querySelector('.hw-split');
  const slider = stage.querySelector('input');
  const original = stage.querySelector('.hw-original');
  const layer = stage.querySelector('.hw-layer');
  original.src = media[0].src;
  original.alt = media[0].alt;
  function wipe() {
    split.style.setProperty('--wipe',slider.value+'%');
    slider.setAttribute('aria-valuetext',slider.value+'% original hardware');
  }
  slider.oninput = wipe;
  viewChoices(stage,['Original vs routing','Original vs 3D'],0,i=>{
    split.classList.toggle('rendered', i===1);
    layer.src = media[1+i].src;
    layer.alt = media[1+i].alt;
    if (slider.valueAsNumber>94) slider.value=48;
    wipe();
    note.textContent = 'Drag the divider to compare the original board (left) with '+(i?'the KiCad 3D view':'the KiCad routing')+' (right). Physical fit is unverified.';
  });
}

function dashView(stage,media,note) {
  stage.innerHTML = '<div class="hw-dash"><div class="dash-face"><div class="dash-top"><strong><i>///</i> APEX</strong><span>Simulation</span></div><div class="dash-body"></div></div></div><label class="dash-speed">Speed <input type="range" min="0" max="160" value="72" aria-label="Simulated speed in kilometres per hour"><output>72 km/h</output></label>';
  const screen = stage.querySelector('.dash-body');
  const slider = stage.querySelector('input');
  const readout = stage.querySelector('output');
  let page = 0;
  function update() {
    const speed = slider.valueAsNumber;
    const rpm = Math.round(800 + speed * (2350-800)/72);
    const warn = speed > 100;
    readout.value = speed+' km/h';
    stage.querySelector('.dash-face').classList.toggle('over-limit',warn && page===0);
    if(page===0){
      screen.querySelector('.rpm').textContent = rpm;
      screen.querySelector('.speed').textContent = speed;
      screen.querySelector('.rpm-bar').style.setProperty('--level',100*rpm/4800+'%');
      screen.querySelector('.limit').textContent = warn ? 'Over limit' : 'Limit';
    } else if(page===1) {
      screen.querySelector('.rpm').textContent = rpm+' rpm';
      screen.querySelector('.speed').textContent = speed+' km/h';
    }
  }
  slider.oninput = update;
  viewChoices(stage,['Drive','Engine','Faults'],0,i=>{
    page = i;
    stage.querySelector('.dash-speed').hidden = i===2;
    if(i===0) screen.innerHTML='<div class="rpm-line">RPM <b class="rpm"></b></div><div class="rpm-bar"></div><div class="speed-main"><b class="speed"></b> km/h</div><div class="dash-readings"><div>Coolant<b>89 °C</b></div><div><span class="limit">Limit</span><b>100</b></div><div>Voltage<b>13.9 V</b></div></div>';
    if(i===1) screen.innerHTML='<div class="dash-list"><div>Engine<b class="rpm"></b></div><div>Coolant<b>89 °C</b></div><div>ECU voltage<b>13.9 V</b></div><div>Speed<b class="speed"></b></div></div>';
    if(i===2) screen.innerHTML='<div class="dash-list faults"><div>Engine 01<b>3 stored</b></div><div>Coolant · G62<b>00522</b></div><div>Air flow · G70<b>00553</b></div><div>Oxygen · G39<b>00525</b></div></div>';
    update();
    note.textContent = i===2 ? 'Sample fault codes for interface testing. No ECU was connected.' : 'Illustrative data only. Move the slider past 100 km/h in Drive to see the speed alert. Vehicle testing is pending.';
  });
}

function initHeroVideo() {
  const video=document.querySelector('.hero-video-bg video');
  if (!video) return;
  const source=video.querySelector('source'),still=document.getElementById('sceneStill');
  const link=document.getElementById('reelLink'),toggle=document.getElementById('heroMotion');
  const buttons=[...document.querySelectorAll('[data-scene]')];
  let stillProgress=0, lastTick=0;
  const progress=value=>buttons[scene].style.setProperty('--elapsed',Math.min(100,Math.max(0,value))+'%');
  const titles=['Auxilio · Competition robot','Gesture-controlled car','OnPole · Six-layer wearable','APEX · Driver display'];
  const tags=['First place','Drive demo','KiCad 3D','Simulation'];
  const images=['','','assets/projects/onpole-wearable-pcb/wearable-bottom.webp','assets/projects/apex/dashboard.png'];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let scene=0,timer,visible=false,run=!reduced.matches&&!navigator.connection?.saveData;
  function label(i){
    scene=i;
    stillProgress=0;
    progress(0);
    link.textContent=titles[i];
    link.href='project.html?id='+buttons[i].dataset.scene;
    document.getElementById('sceneTag').textContent='0'+(i+1)+' / 04  ·  '+tags[i];
    buttons.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(j===i)));
  }
  function sync(){
    clearInterval(timer);
    const play=run&&visible&&!document.hidden&&!document.querySelector('.hw-dialog[open]');
    toggle.textContent=run?'Pause':'Play';
    if(!play||scene>=2)video.pause();
    if(!play)return;
    if(scene>=2){
      lastTick=performance.now();
      timer=setInterval(()=>{
        const now=performance.now();
        stillProgress+=now-lastTick;
        lastTick=now;
        progress(stillProgress/50);
        if(stillProgress>=5000)choose((scene+1)%buttons.length);
      },100);
      return;
    }
    if(!source.hasAttribute('src')){source.src=source.dataset.src;video.load();}
    video.play().catch(e=>{if(e.name!=='AbortError'&&scene<2){run=false;toggle.textContent='Play';}});
  }
  function choose(i){
    label(i);
    still.hidden=i<2;
    if(i>=2)still.src=images[i];
    else {
      if(!source.hasAttribute('src')){source.src=source.dataset.src;video.load();}
      video.currentTime=i*5+.25;
    }
    sync();
  }
  video.addEventListener('timeupdate',()=>{if(scene<2&&!video.seeking&&!video.ended){const i=video.currentTime<5?0:1;if(i!==scene)label(i);progress((video.currentTime-i*5)*20);}});
  video.addEventListener('ended',()=>choose(2));
  buttons.forEach((btn,i)=>btn.onclick=()=>choose(i));
  toggle.onclick=()=>{run=!run;sync()};
  toggle.hidden=false;
  label(0);
  document.addEventListener('visibilitychange',sync);
  document.addEventListener('hardwareviewchange',sync);
  reduced.addEventListener('change',()=>{if(reduced.matches){run=false;sync()}});
  if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(video);
  else {visible=true;sync()}
}

/* ============================================================
   INIT
   ============================================================ */
document.addEventListener('DOMContentLoaded', function() {
  isDevMode = new URLSearchParams(window.location.search).get('admin') === '1';
  setYear();
  initHeroVideo();
  initHeaderScroll();
  initHamburger();
  setupFadeObserver();
  observeFadeElements();
  initLightboxUI();
  initUtilities();
  initScrollProgress();
  Promise.all([loadData(), loadPageContent()]).then(async function() {
    function display() {
      renderSectionContent();
      if (document.getElementById('projectGrid')) renderProjects();
      if (document.querySelector('.project-page')) renderProjectDetail();
    }
    if (!isDevMode) display();
    if (location.protocol !== 'file:') {
      try {
        // Revalidate without delaying the visitor's first view. Never replace edited data.
        const [fresh, sections] = await Promise.all(['portfolio-data.json','site-content.json'].map(async file=>{
          const r = await fetch(file, {cache:'no-store', signal:AbortSignal.timeout(5500)});
          if (!r.ok) throw Error(file);
          return r.json();
        }));
        if (!Array.isArray(fresh) || !fresh.length || !sections) throw Error('Invalid content');
        const changed = JSON.stringify(fresh)!==JSON.stringify(window.PORTFOLIO_DATA) ||
          JSON.stringify(sections)!==JSON.stringify(window.PORTFOLIO_PAGE_CONTENT);
        if (changed && !adminDirty) {
          document.querySelector('.hw-dialog[open]')?.close();
          projects = fresh;
          sanitizeProjects();
          pageContent = sections;
          if (!isDevMode) display();
        }
      } catch (_) {
        if (isDevMode) {
          display();
          showToast('Unable to check the current content. Reload before editing.');
          return;
        }
      }
    }
    if (isDevMode) {
      restoreDraft();
      display();
      initAdminPanel();
      initSectionEditors();
    }
  });
});
