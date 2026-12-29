// ============================================================
//  BUSINESS CONFIGURATION  — edit this file to update all
//  contact details across the entire website.
// ============================================================
const BUSINESS = {
  name:        'Primeton Uniforms',
  tagline:     'Uniforms That Define Your Identity',
  description: 'Premium uniform manufacturer supplying schools, colleges, corporates, industrial and hospitality sectors across India.',

  // ── Contact ──────────────────────────────────────────────
  whatsapp:  '917249520950',   // country code + number, no + or spaces
  email:     'orders@primetonuniform.com',
  phone:     '+91 72495 20950',
  address:   'Gat No 183, Khandobachi Wadi, Near ZP School, Dhanore, Khed, Pune – 412105, Maharashtra, India',

  // ── Social ───────────────────────────────────────────────
  instagram: 'https://instagram.com/primetonuniforms',
  linkedin:  'https://linkedin.com/company/primetonuniforms',
  facebook:  'https://facebook.com/primetonuniforms',
};

// WhatsApp message builder
function buildWhatsAppURL(product, colour, size) {
  const msg =
`Hello,

I am interested in ordering the following uniform:

Product Name  : ${product.name}
Product ID    : ${product.id}
Category      : ${product.categoryLabel}
Selected Colour: ${colour || product.colours[0].name}
Fabric        : ${product.fabric}
Size          : ${size || 'Please advise'}

Please share the pricing, minimum order quantity and further details.

Thank you.`;
  return `https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(msg)}`;
}

// Email enquiry builder
function buildEmailURL(product, colour, size, message) {
  const subject = `Uniform Enquiry – ${product.name} [${product.id}]`;
  const body =
`Hello Primeton Uniforms Team,

I would like to enquire about the following uniform:

Product Name   : ${product.name}
Product ID     : ${product.id}
Category       : ${product.categoryLabel}
Selected Colour: ${colour || product.colours[0].name}
Fabric         : ${product.fabric}
Size           : ${size || 'Not specified'}

Additional message:
${message || 'Please share pricing and minimum order quantity.'}

Thank you.`;
  return `mailto:${BUSINESS.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
