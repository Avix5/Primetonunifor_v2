(() => {
  const client = getSupabaseClient();
  const loginView = document.getElementById('login-view');
  const dashboard = document.getElementById('dashboard-view');
  const loginMessage = document.getElementById('login-message');
  const message = document.getElementById('admin-message');
  const rows = document.getElementById('product-rows');
  const dialog = document.getElementById('product-dialog');
  const form = document.getElementById('product-form');
  const filesInput = document.getElementById('image-files');
  const previews = document.getElementById('image-previews');
  let products = [], images = [], pendingFiles = [];
  const categories = CATEGORIES;

  const say = (node, text, tone = '') => { node.textContent = text; node.className = `admin-message ${tone}`; };
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = value => value == null || value === '' ? '—' : new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(value);
  document.querySelector('[name="category"]').innerHTML = categories.map(c => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('');

  if (!client) {
    say(loginMessage, 'Supabase is not configured. Set the project URL and anon key in js/supabase-config.js.', 'error');
  }

  async function isAdmin() {
    if (!client) return false;
    const { data: { user } } = await client.auth.getUser();
    if (!user) return false;
    const { data, error } = await client.from('admin_users').select('user_id').eq('user_id', user.id).maybeSingle();
    if (error) throw error;
    return !!data;
  }

  async function setSession() {
    try {
      const { data: { session } } = await client.auth.getSession();
      if (!session) { loginView.hidden = false; dashboard.hidden = true; return; }
      if (!(await isAdmin())) {
        await client.auth.signOut(); loginView.hidden = false; dashboard.hidden = true;
        say(loginMessage, 'This account does not have product admin access.', 'error'); return;
      }
      loginView.hidden = true; dashboard.hidden = false;
      document.getElementById('session-actions').innerHTML = '<button class="admin-secondary" id="sign-out">Sign out</button>';
      document.getElementById('sign-out').onclick = async () => { await client.auth.signOut(); location.reload(); };
      await refresh();
    } catch (error) { say(loginMessage, error.message || 'Could not verify admin access.', 'error'); }
  }

  async function refresh() {
    say(message, 'Loading products…');
    const { data, error } = await client.from('products').select('*').order('updated_at', {ascending:false});
    if (error) { say(message, error.message, 'error'); return; }
    products = data || []; renderRows(); say(message, '');
  }

  function renderRows() {
    const q = document.getElementById('admin-search').value.trim().toLowerCase();
    const filter = document.getElementById('admin-filter').value;
    const list = products.filter(p => (!q || `${p.name} ${p.id} ${p.category}`.toLowerCase().includes(q)) && (filter === 'all' || (filter === 'active' && p.is_active) || (filter === 'inactive' && !p.is_active) || (filter === 'featured' && p.is_featured)));
    document.getElementById('product-total').textContent = `${list.length} of ${products.length} products`;
    rows.innerHTML = list.length ? list.map(p => `<tr><td><div class="product-cell"><img src="${escapeHtml((p.images||[])[0]||'assets/logo.png')}" alt=""><div><strong>${escapeHtml(p.name)}</strong><small>${escapeHtml(p.id)}${p.is_featured?' · Featured':''}</small></div></div></td><td>${escapeHtml((categories.find(c=>c.id===p.category)||{}).shortName||p.category)}</td><td>${money(p.price)}</td><td>${p.stock}</td><td><span class="status-pill ${p.is_active?'':'off'}">${p.is_active?'Visible':'Hidden'}</span></td><td><div class="row-actions"><button data-edit="${escapeHtml(p.id)}">Edit</button><button data-delete="${escapeHtml(p.id)}">Delete</button></div></td></tr>`).join('') : '<tr><td class="empty-row" colspan="6">No products match this filter.</td></tr>';
    rows.querySelectorAll('[data-edit]').forEach(button => button.onclick = () => resetForm(products.find(p => p.id === button.dataset.edit)));
    rows.querySelectorAll('[data-delete]').forEach(button => button.onclick = () => deleteProduct(button.dataset.delete));
  }

  function previewImages() {
    previews.querySelectorAll('img[data-preview-url]').forEach(img => URL.revokeObjectURL(img.dataset.previewUrl));
    previews.innerHTML = images.map((src, i) => `<div class="preview-item"><img src="${escapeHtml(src)}" alt="Product image ${i+1}"><button type="button" data-remove-image="${i}" aria-label="Remove image">×</button></div>`).join('') + pendingFiles.map((file, i) => `<div class="preview-item"><img src="${URL.createObjectURL(file)}" alt="Selected image"><button type="button" data-remove-file="${i}" aria-label="Remove image">×</button></div>`).join('');
    [...previews.querySelectorAll('.preview-item img')].slice(images.length).forEach(img => img.dataset.previewUrl = img.src);
    previews.querySelectorAll('[data-remove-image]').forEach(b => b.onclick = () => { images.splice(Number(b.dataset.removeImage),1); previewImages(); });
    previews.querySelectorAll('[data-remove-file]').forEach(b => b.onclick = () => { pendingFiles.splice(Number(b.dataset.removeFile),1); previewImages(); });
  }

  function resetForm(product = null) {
    form.reset(); images = product ? [...(product.images || [])] : []; pendingFiles = [];
    form.elements.id.value = product?.id || ''; form.elements.productId.value = product?.id || '';
    form.elements.productId.disabled = !!product;
    form.elements.name.value = product?.name || ''; form.elements.category.value = product?.category || categories[0].id;
    form.elements.price.value = product?.price ?? ''; form.elements.originalPrice.value = product?.original_price ?? '';
    form.elements.stock.value = product?.stock ?? 0; form.elements.shortDescription.value = product?.short_description || '';
    form.elements.description.value = product?.description || ''; form.elements.fabric.value = product?.fabric || '';
    form.elements.sizes.value = (product?.sizes || []).join(', ');
    form.elements.specifications.value = Object.entries(product?.specifications || {}).map(([k,v])=>`${k}: ${v}`).join('\n');
    form.elements.featured.checked = !!product?.is_featured; form.elements.active.checked = product ? !!product.is_active : true;
    document.getElementById('form-title').textContent = product ? 'Edit product' : 'Add product';
    document.getElementById('save-product').textContent = product ? 'Save changes' : 'Create product';
    say(document.getElementById('save-message'), ''); previewImages(); dialog.showModal();
  }

  function storagePath(url) {
    const marker = '/storage/v1/object/public/product-images/';
    const at = String(url).indexOf(marker);
    return at < 0 ? null : decodeURIComponent(String(url).slice(at + marker.length));
  }

  async function uploadStorageFile(path, file) {
    const { data: { session } } = await client.auth.getSession();
    if (!session) throw new Error('Your session expired. Sign in again to upload images.');
    const url = `${window.SUPABASE_CONFIG.url.replace(/\/$/,'')}/storage/v1/object/product-images/${path.split('/').map(encodeURIComponent).join('/')}`;
    return new Promise((resolve, reject) => {
      const request = new XMLHttpRequest();
      request.open('POST', url);
      request.setRequestHeader('Authorization', `Bearer ${session.access_token}`);
      request.setRequestHeader('apikey', window.SUPABASE_CONFIG.anonKey);
      request.setRequestHeader('Content-Type', file.type);
      request.setRequestHeader('x-upsert', 'false');
      request.upload.onprogress = event => {
        if (event.lengthComputable) {
          const bar = document.querySelector('#save-message .upload-state i');
          if (bar) { bar.style.animation = 'none'; bar.style.transform = 'none'; bar.style.width = `${Math.round(event.loaded/event.total*100)}%`; }
        }
      };
      request.onload = () => {
        if (request.status >= 200 && request.status < 300) resolve();
        else { let detail = `Upload failed (${request.status}).`; try { detail = JSON.parse(request.responseText).message || detail; } catch {} reject(new Error(detail)); }
      };
      request.onerror = () => reject(new Error('Network error while uploading image.'));
      request.onabort = () => reject(new Error('Image upload was cancelled.'));
      request.send(file);
    });
  }

  async function uploadImages(productId, added) {
    for (let i=0; i<pendingFiles.length; i++) {
      const file = pendingFiles[i];
      say(document.getElementById('save-message'), `Uploading image ${i+1} of ${pendingFiles.length}…`);
      document.getElementById('save-message').insertAdjacentHTML('beforeend', '<div class="upload-state"><i></i></div>');
      const safeName = file.name.toLowerCase().replace(/[^a-z0-9._-]+/g,'-');
      const path = `${productId}/${crypto.randomUUID()}-${safeName}`;
      await uploadStorageFile(path, file);
      added.push(client.storage.from('product-images').getPublicUrl(path).data.publicUrl);
    }
  }

  async function saveProduct(event) {
    event.preventDefault();
    const button = document.getElementById('save-product'); button.disabled = true;
    const id = form.elements.productId.value.trim(); let uploaded = [];
    try {
      const prior = products.find(p => p.id === form.elements.id.value);
      await uploadImages(id, uploaded);
      const specifications = {};
      form.elements.specifications.value.split('\n').map(s=>s.split(':')).filter(pair=>pair.length>1).forEach(pair=>specifications[pair.shift().trim()] = pair.join(':').trim());
      const values = { id, name:form.elements.name.value.trim(), category:form.elements.category.value,
        short_description:form.elements.shortDescription.value.trim(), description:form.elements.description.value.trim(),
        price:form.elements.price.value===''?null:Number(form.elements.price.value),
        original_price:form.elements.originalPrice.value===''?null:Number(form.elements.originalPrice.value),
        stock:Number(form.elements.stock.value), images:[...images,...uploaded], is_featured:form.elements.featured.checked,
        is_active:form.elements.active.checked, fabric:form.elements.fabric.value.trim()||'Please enquire',
        sizes:form.elements.sizes.value.split(',').map(s=>s.trim()).filter(Boolean), specifications,
        colours:prior?.colours || [{name:'Standard',hex:'#001F5B'}] };
      const { error } = await client.from('products').upsert(values, {onConflict:'id'});
      if (error) throw error;
      const keep = new Set(values.images);
      const stalePaths = (prior?.images||[]).filter(url=>!keep.has(url)).map(storagePath).filter(Boolean);
      let cleanupWarning = '';
      if (stalePaths.length) { const { error: removeError } = await client.storage.from('product-images').remove(stalePaths); if (removeError) cleanupWarning = `Saved product. Some old images could not be removed: ${removeError.message}`; }
      dialog.close(); await refresh();
      if (cleanupWarning) say(message, cleanupWarning, 'error');
    } catch (error) {
      if (uploaded.length) { const paths = uploaded.map(storagePath).filter(Boolean); if (paths.length) await client.storage.from('product-images').remove(paths); }
      say(document.getElementById('save-message'), error.message || 'Could not save product.', 'error');
    } finally { button.disabled = false; }
  }

  async function deleteProduct(id) {
    const product = products.find(p=>p.id===id); if (!product || !confirm(`Delete “${product.name}”? This cannot be undone.`)) return;
    say(message, 'Deleting product…');
    const { error } = await client.from('products').delete().eq('id',id);
    if (error) { say(message,error.message,'error'); return; }
    const paths = (product.images||[]).map(storagePath).filter(Boolean);
    let cleanupWarning = '';
    if (paths.length) { const { error: storageError } = await client.storage.from('product-images').remove(paths); if (storageError) cleanupWarning = `Product deleted. Some images remain in Storage: ${storageError.message}`; }
    await refresh();
    if (cleanupWarning) say(message,cleanupWarning,'error');
  }

  document.getElementById('login-form').addEventListener('submit', async event => {
    event.preventDefault(); if (!client) return;
    const data = new FormData(event.currentTarget); say(loginMessage,'Signing in…');
    const { error } = await client.auth.signInWithPassword({email:data.get('email'),password:data.get('password')});
    if (error) { say(loginMessage,error.message,'error'); return; }
    await setSession();
  });
  document.getElementById('new-product').onclick = () => resetForm();
  document.getElementById('close-dialog').onclick = document.getElementById('cancel-dialog').onclick = () => dialog.close();
  form.addEventListener('submit', saveProduct);
  document.getElementById('admin-search').oninput = renderRows;
  document.getElementById('admin-filter').onchange = renderRows;
  filesInput.onchange = () => {
    const allowed = ['image/jpeg','image/png','image/webp'];
    const selected = [...filesInput.files];
    const bad = selected.find(file=>!allowed.includes(file.type) || file.size > 5*1024*1024);
    if (bad) { say(document.getElementById('save-message'), `${bad.name}: use JPG, PNG or WebP up to 5 MB.`, 'error'); filesInput.value=''; return; }
    pendingFiles.push(...selected); filesInput.value=''; previewImages();
  };
  window.addEventListener('beforeunload',()=>previews.querySelectorAll('img[data-preview-url]').forEach(img=>URL.revokeObjectURL(img.dataset.previewUrl)));
  setSession();
})();
