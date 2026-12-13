// Сторінка-превʼю для ссылки на конкретний ноутбук: https://www.kyivlaptop.biz.ua/p/155
// Месенджери (Telegram, Viber, WhatsApp...) не бачать частину адреси після #, тому показують
// картинку головної сторінки. Тут для кожного ноутбука віддаємо власні og-теги з його першим фото.
// Людину ця сторінка одразу перекидає на звичайний сайт: /#155
const fs = require('fs');
const path = require('path');

const SITE = 'https://www.kyivlaptop.biz.ua';
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function loadProducts() {
  const src = fs.readFileSync(path.join(process.cwd(), 'products.js'), 'utf8');
  return new Function(src + '\n;return L;')();
}

module.exports = function handler(req, res) {
  const id = parseInt(String((req.query && req.query.id) || ''), 10);
  let item = null;
  try { item = loadProducts().filter(x => x.id === id)[0] || null; } catch (e) { item = null; }

  if (!item) {
    res.statusCode = 302;
    res.setHeader('Location', '/');
    return res.end();
  }

  const pad = ('00' + item.id).slice(-3);
  const title = item.n + ' #' + pad + (item.sold ? ' (продано)' : '') + ' — купити б/у в Києві | KyivLaptop';
  const specs = [item.scr ? item.scr + '"' : '', item.cpu, item.gpu, item.ram ? item.ram + ' ОЗУ' : '', item.disk].filter(Boolean).join(', ');
  const price = item.price ? 'Ціна: ' + String(item.price).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' грн. ' : '';
  const desc = price + specs + '. Гарантія, відправка по всій Україні.';
  const photo = item.photos && item.photos[0] ? item.photos[0] : 'images/og.jpg';
  const img = SITE + '/' + encodeURI(photo);
  const url = SITE + '/p/' + pad;

  const html = '<!doctype html><html lang="uk"><head><meta charset="utf-8">' +
    '<title>' + esc(title) + '</title>' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta name="robots" content="noindex,follow">' +
    '<link rel="canonical" href="' + SITE + '/">' +
    '<meta name="description" content="' + esc(desc) + '">' +
    '<meta property="og:type" content="website"><meta property="og:locale" content="uk_UA">' +
    '<meta property="og:site_name" content="KyivLaptop">' +
    '<meta property="og:title" content="' + esc(title) + '">' +
    '<meta property="og:description" content="' + esc(desc) + '">' +
    '<meta property="og:url" content="' + url + '">' +
    '<meta property="og:image" content="' + esc(img) + '">' +
    '<meta name="twitter:card" content="summary_large_image">' +
    '<meta name="twitter:image" content="' + esc(img) + '">' +
    '</head><body>' +
    '<script>location.replace("/#' + pad + '")</script>' +
    '<noscript><a href="/#' + pad + '">Відкрити ' + esc(item.n) + '</a></noscript>' +
    '</body></html>';

  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
  res.end(html);
};
