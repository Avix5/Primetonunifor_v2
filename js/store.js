// Static-site Supabase adapter. The anon key is public; database/storage RLS
// policies in supabase/migrations must remain enabled for security.
let supabaseClient = null;
let productLoadError = null;

function getSupabaseClient() {
  if (supabaseClient) return supabaseClient;
  const cfg = window.SUPABASE_CONFIG || {};
  if (!cfg.url || !cfg.anonKey || !window.supabase) return null;
  supabaseClient = window.supabase.createClient(cfg.url, cfg.anonKey);
  return supabaseClient;
}

async function loadProducts() {
  const client = getSupabaseClient();
  if (!client) return PRODUCTS;
  const { data, error } = await client.from('products').select('*').eq('is_active', true).order('created_at', { ascending: false });
  if (error) {
    productLoadError = error;
    console.error('Could not load products from Supabase:', error.message);
    return PRODUCTS;
  }
  PRODUCTS = (data || []).map(row => {
    const category = getCategoryById(row.category) || CATEGORIES[0];
    const images = Array.isArray(row.images) ? row.images : [];
    return {
      id: row.id, name: row.name, category: category.id, categoryLabel: category.name,
      shortDescription: row.short_description || row.description || '',
      description: row.description || '', image: images[0] || category.image,
      gallery: images.length ? images : [category.image], colours: row.colours || [{ name: 'Standard', hex: '#001F5B' }],
      fabric: row.fabric || 'Please enquire', sizes: row.sizes || [], specifications: row.specifications || {},
      featured: !!row.is_featured, price: row.price, originalPrice: row.original_price,
      stock: row.stock, isActive: row.is_active
    };
  });
  productLoadError = null;
  return PRODUCTS;
}

function showProductLoadError(target) {
  if (!productLoadError || !target) return;
  target.insertAdjacentHTML('afterbegin', '<div class="store-notice" role="status">Showing saved catalog data because the live catalog could not be reached. Check Supabase configuration and policies.</div>');
}
