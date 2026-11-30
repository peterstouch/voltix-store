/**
 * Voltix core: store state (cart, wishlist, orders, account), shared layout, product cards,
 * search, quick view, drawers, toasts and animations. Plain JS — no build step required.
 */
(function () {
	'use strict';

	var D = window.VX_DATA;
	var d = document;
	var VX = window.VX = {};

	/* ------------------------------------------------------------------
	 * Utilities
	 * ---------------------------------------------------------------- */
	var $ = VX.$ = function (s, c) { return (c || d).querySelector(s); };
	var $$ = VX.$$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
	var esc = VX.esc = function (s) {
		return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) {
			return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
		});
	};
	var fmt = new Intl.NumberFormat(D.store.locale, { style: 'currency', currency: D.store.currency });
	var money = VX.money = function (n) { return fmt.format(Math.round(Number(n) * 100) / 100); };
	VX.param = function (k) { return new URLSearchParams(location.search).get(k); };
	VX.url = function (page, params) {
		var q = params ? new URLSearchParams(params).toString() : '';
		return page + (q ? '?' + q : '');
	};
	var store = VX.store = {
		get: function (k, fb) { try { var v = localStorage.getItem('vx_' + k); return v ? JSON.parse(v) : fb; } catch (e) { return fb; } },
		set: function (k, v) { try { localStorage.setItem('vx_' + k, JSON.stringify(v)); } catch (e) {} }
	};
	var emit = VX.emit = function (name, detail) { d.dispatchEvent(new CustomEvent(name, { detail: detail })); };
	VX.on = function (name, fn) { d.addEventListener(name, function (e) { fn(e.detail); }); };

	/* Icons (same set as the theme) */
	var ICONS = {
		search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
		user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
		heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
		bag: '<path d="M5 8h14l-1 12.5a1 1 0 0 1-1 .9H7a1 1 0 0 1-1-.9L5 8z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>',
		'cart-plus': '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2.5 3.5h3l2.6 12a1 1 0 0 0 1 .8h9.3a1 1 0 0 0 1-.8l1.6-8H6.2"/><path d="M13.5 9v4M11.5 11h4"/>',
		menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
		close: '<path d="M18 6 6 18M6 6l12 12"/>',
		'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
		'arrow-up-right': '<path d="M7 17 17 7M8 7h9v9"/>',
		'chevron-left': '<path d="m15 18-6-6 6-6"/>',
		'chevron-right': '<path d="m9 18 6-6-6-6"/>',
		'chevron-down': '<path d="m6 9 6 6 6-6"/>',
		truck: '<path d="M3 6h11v10H3z"/><path d="M14 9h4l3 3v4h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
		shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3z"/><path d="m9 12 2 2 4-4"/>',
		refresh: '<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/>',
		headset: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><path d="M4 14h3v6H5a1 1 0 0 1-1-1v-5zM20 14h-3v6h2a1 1 0 0 0 1-1v-5z"/>',
		eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
		grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
		list: '<path d="M9 6h12M9 12h12M9 18h12"/><path d="M4 6h.01M4 12h.01M4 18h.01" stroke-width="3"/>',
		filter: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
		check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
		plus: '<path d="M12 5v14M5 12h14"/>',
		minus: '<path d="M5 12h14"/>',
		zap: '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/>',
		mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7.5 8.5 6 8.5-6"/>',
		lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/>',
		trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
		sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
		'credit-card': '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6.5 15h4"/>',
		'badge-check': '<path d="M12 2.5 14.6 4l3 .2.9 2.9 2.2 2-1.1 2.9 1.1 2.9-2.2 2-.9 2.9-3 .2L12 21.5 9.4 20l-3-.2-.9-2.9-2.2-2L4.4 12 3.3 9.1l2.2-2 .9-2.9 3-.2z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
		package: '<path d="M21 8 12 3 3 8v8l9 5 9-5V8z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
		tag: '<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9-9-9z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
		logout: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
		pin: '<path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
		instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01" stroke-width="2.5"/>',
		facebook: '<path d="M15 3h-2.5A3.5 3.5 0 0 0 9 6.5V10H6v4h3v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h2V3z"/>',
		x: '<path d="M4 4h4.5L20 20h-4.5z"/><path d="m20 4-6.6 7.3M4 20l6.6-7.3"/>',
		youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="m10 9 5 3-5 3z"/>',
		tiktok: '<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.5 2.8 2.4 4.5 5 4.7"/>'
	};
	var icon = VX.icon = function (name, size, cls) {
		size = size || 20;
		return '<svg class="vx-i vx-i--' + name + (cls ? ' ' + cls : '') + '" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (ICONS[name] || '') + '</svg>';
	};

	/* ------------------------------------------------------------------
	 * Catalogue helpers
	 * ---------------------------------------------------------------- */
	var byId = {};
	D.products.forEach(function (p) { byId[p.id] = p; });
	VX.product = function (id) { return byId[id] || null; };
	VX.category = function (id) { return D.categories.filter(function (c) { return c.id === id; })[0] || null; };
	VX.brands = function () {
		var seen = {};
		D.products.forEach(function (p) { seen[p.brand] = (seen[p.brand] || 0) + 1; });
		return Object.keys(seen).sort().map(function (b) { return { name: b, count: seen[b] }; });
	};
	VX.catCount = function (id) { return D.products.filter(function (p) { return p.category === id; }).length; };
	VX.slug = function (s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };

	VX.reviews = function (id) {
		var local = store.get('reviews', []);
		return D.reviews.concat(local).filter(function (r) { return !id || r.product === id; })
			.sort(function (a, b) { return a.date < b.date ? 1 : -1; });
	};
	VX.rating = function (id) {
		var rs = VX.reviews(id);
		if (!rs.length) { return { avg: 0, count: 0 }; }
		var sum = rs.reduce(function (s, r) { return s + Number(r.rating); }, 0);
		return { avg: Math.round((sum / rs.length) * 10) / 10, count: rs.length };
	};
	VX.discount = function (p) { return p.sale && p.sale < p.price ? Math.round((p.price - p.sale) / p.price * 100) : 0; };
	VX.isNew = function (p) {
		var days = (Date.now() - new Date(p.date).getTime()) / 864e5;
		return days >= 0 && days <= 30;
	};
	VX.inStock = function (p) { return p.stock > 0; };
	VX.optAdd = function (p, optName) {
		if (!p.options || !optName) { return 0; }
		var v = p.options.values.filter(function (x) { return x.name === optName; })[0];
		return v ? v.add : 0;
	};
	VX.unitPrice = function (p, optName) { return (p.sale || p.price) + VX.optAdd(p, optName); };
	VX.regPrice = function (p, optName) { return p.price + VX.optAdd(p, optName); };
	VX.colorHex = function (p, colorName) {
		var c = (p.colors || []).filter(function (x) { return x.name === colorName; })[0];
		return c ? c.hex : (p.colors && p.colors[0] ? p.colors[0].hex : '#5b5e66');
	};
	VX.art = function (p, colorName, view) {
		if (p.image) { return '<img src="' + esc(p.image) + '" alt="' + esc(p.name) + '" loading="lazy">'; }
		return window.VX_ART(p.art, VX.colorHex(p, colorName), view || 0, p.name);
	};
	VX.priceHTML = function (p, optName) {
		var u = VX.unitPrice(p, optName), r = VX.regPrice(p, optName);
		return '<span class="price">' + (p.sale ? '<del aria-label="Original price">' + money(r) + '</del> <ins>' + money(u) + '</ins>' : money(u)) + '</span>';
	};
	VX.stars = function (avg, count, size) {
		var pct = Math.max(0, Math.min(100, (avg / 5) * 100));
		return '<span class="vx-rating"><span class="vx-stars" style="--r:' + pct + '%' + (size ? ';--size:' + size + 'px' : '') + '" role="img" aria-label="Rated ' + avg + ' out of 5"></span>' +
			(count != null ? '<span class="vx-rating__count">' + (count ? '(' + count + ')' : 'No reviews yet') + '</span>' : '') + '</span>';
	};
	VX.availability = function (p) {
		if (!p.stock) { return '<p class="vx-availability is-out"><span class="vx-availability__dot"></span>Out of stock</p>'; }
		if (p.stock <= 5) { return '<p class="vx-availability is-low"><span class="vx-availability__dot"></span>Only ' + p.stock + ' left in stock</p>'; }
		return '<p class="vx-availability is-in"><span class="vx-availability__dot"></span>In stock — ready to ship</p>';
	};

	/* Sorting / querying */
	VX.query = function (type, limit) {
		var list = D.products.slice();
		if (type === 'trending') {
			list = list.filter(function (p) { return p.featured; });
			list.sort(function (a, b) { return VX.rating(b.id).count - VX.rating(a.id).count || b.sales - a.sales; });
		} else if (type === 'best') {
			list.sort(function (a, b) { return b.sales - a.sales; });
		} else if (type === 'latest') {
			list.sort(function (a, b) { return a.date < b.date ? 1 : -1; });
		} else if (type === 'sale') {
			list = list.filter(function (p) { return p.sale; }).sort(function (a, b) { return VX.discount(b) - VX.discount(a); });
		}
		return limit ? list.slice(0, limit) : list;
	};

	/* ------------------------------------------------------------------
	 * Cart
	 * ---------------------------------------------------------------- */
	var cart = VX.cart = {
		items: function () {
			return store.get('cart', []).filter(function (i) { return byId[i.id]; });
		},
		save: function (items) { store.set('cart', items); emit('vx:cart', items); },
		key: function (id, color, opt) { return [id, color || '', opt || ''].join('|'); },
		add: function (id, qty, color, opt) {
			var p = byId[id];
			if (!p || !p.stock) { return false; }
			color = color || (p.colors && p.colors[0] ? p.colors[0].name : '');
			opt = opt || (p.options ? p.options.values[0].name : '');
			var items = cart.items();
			var k = cart.key(id, color, opt);
			var found = items.filter(function (i) { return i.key === k; })[0];
			if (found) { found.qty = Math.min(p.stock, found.qty + qty); }
			else { items.push({ key: k, id: id, color: color, opt: opt, qty: Math.min(p.stock, qty) }); }
			cart.save(items);
			return true;
		},
		setQty: function (key, qty) {
			var items = cart.items();
			items.forEach(function (i) { if (i.key === key) { i.qty = Math.max(1, Math.min(byId[i.id].stock || 1, qty)); } });
			cart.save(items);
		},
		remove: function (key) { cart.save(cart.items().filter(function (i) { return i.key !== key; })); },
		clear: function () { cart.save([]); store.set('coupon', null); },
		count: function () { return cart.items().reduce(function (s, i) { return s + i.qty; }, 0); },
		line: function (i) { return VX.unitPrice(byId[i.id], i.opt) * i.qty; },
		subtotal: function () { return cart.items().reduce(function (s, i) { return s + cart.line(i); }, 0); },
		coupon: function () { return store.get('coupon', null); },
		applyCoupon: function (code) {
			code = String(code || '').trim().toUpperCase();
			var c = D.store.coupons[code];
			if (!c) { return { ok: false, msg: 'That coupon code isn’t valid.' }; }
			if (c.min && cart.subtotal() < c.min) { return { ok: false, msg: 'This coupon requires a subtotal of ' + money(c.min) + '.' }; }
			store.set('coupon', code);
			emit('vx:cart', cart.items());
			return { ok: true, msg: 'Coupon “' + code + '” applied: ' + c.label + '.' };
		},
		removeCoupon: function () { store.set('coupon', null); emit('vx:cart', cart.items()); },
		totals: function (shippingId) {
			var sub = cart.subtotal();
			var code = cart.coupon();
			var c = code ? D.store.coupons[code] : null;
			if (c && c.min && sub < c.min) { c = null; }
			var discount = 0;
			if (c && c.type === 'percent') { discount = sub * c.value / 100; }
			if (c && c.type === 'fixed') { discount = Math.min(sub, c.value); }
			var method = D.store.shipping.filter(function (s) { return s.id === shippingId; })[0] || D.store.shipping[0];
			var freeStd = sub >= D.store.freeShippingOver || (c && c.type === 'shipping');
			var ship = sub === 0 ? 0 : (method.id === 'standard' && freeStd ? 0 : method.price);
			if (method.id === 'express' && c && c.type === 'shipping') { ship = method.price - D.store.shipping[0].price; }
			return { subtotal: sub, discount: discount, coupon: c ? code : null, shipping: ship, method: method, total: Math.max(0, sub - discount + ship) };
		}
	};

	/* ------------------------------------------------------------------
	 * Wishlist
	 * ---------------------------------------------------------------- */
	var wish = VX.wish = {
		ids: function () { return store.get('wishlist', []).filter(function (id) { return byId[id]; }); },
		has: function (id) { return wish.ids().indexOf(id) > -1; },
		toggle: function (id) {
			var ids = wish.ids();
			var i = ids.indexOf(id);
			if (i > -1) { ids.splice(i, 1); } else { ids.unshift(id); }
			store.set('wishlist', ids);
			emit('vx:wish', ids);
			return i === -1;
		}
	};

	/* Account (demo: stored locally in this browser) */
	VX.account = {
		current: function () { return store.get('session', null); },
		users: function () { return store.get('users', {}); }
	};

	/* ------------------------------------------------------------------
	 * Product card
	 * ---------------------------------------------------------------- */
	VX.card = function (p) {
		var pct = VX.discount(p);
		var r = VX.rating(p.id);
		var alt = p.colors && p.colors[1] ? p.colors[1].name : null;
		var badges = !p.stock ? '<span class="vx-badge vx-badge--muted">Sold out</span>' : (pct ? '<span class="vx-badge vx-badge--sale">-' + pct + '%</span>' : '');
		if (VX.isNew(p)) { badges += '<span class="vx-badge vx-badge--new">New</span>'; }
		var url = VX.url('product.html', { id: p.id });
		var btn = p.stock
			? '<button type="button" class="vx-addcart button" data-add="' + p.id + '" aria-label="Add ' + esc(p.name) + ' to cart">' + icon('cart-plus', 18) + '<span class="vx-addcart__text">Add to cart</span><span class="vx-addcart__done" aria-hidden="true">' + icon('check', 18) + '</span></button>'
			: '<a class="vx-addcart button vx-addcart--link" href="' + url + '" aria-label="View ' + esc(p.name) + '">' + icon('arrow-right', 18) + '<span class="vx-addcart__text">View product</span></a>';
		return '<li class="vx-card product" data-vx-name="' + esc(p.name) + '" data-id="' + p.id + '">' +
			'<div class="vx-card__media">' +
				'<div class="vx-card__badges">' + badges + '</div>' +
				'<button type="button" class="vx-card__wish" data-wish="' + p.id + '" aria-pressed="false" aria-label="Save ' + esc(p.name) + ' to wishlist">' + icon('heart', 18) + '</button>' +
				'<a class="vx-card__img" href="' + url + '" tabindex="-1" aria-hidden="true">' +
					'<span class="vx-art vx-card__img-main">' + VX.art(p) + '</span>' +
					(alt ? '<span class="vx-art vx-card__img-alt">' + VX.art(p, alt, 3) + '</span>' : '') +
				'</a>' +
				'<button type="button" class="vx-card__quick" data-quick="' + p.id + '">' + icon('eye', 16) + '<span>Quick view</span></button>' +
			'</div>' +
			'<div class="vx-card__body">' +
				'<p class="vx-card__brand">' + esc(p.brand) + '</p>' +
				'<h3 class="vx-card__title"><a href="' + url + '">' + esc(p.name) + '</a></h3>' +
				'<div class="vx-card__rating">' + VX.stars(r.avg, r.count) + '</div>' +
				'<p class="vx-card__excerpt">' + esc(p.short) + '</p>' +
				'<div class="vx-card__foot"><div class="vx-price">' + VX.priceHTML(p) + '</div>' + btn + '</div>' +
			'</div></li>';
	};
	VX.cards = function (list, cls) {
		return '<ul class="products ' + (cls || '') + '">' + list.map(VX.card).join('') + '</ul>';
	};

	/* ------------------------------------------------------------------
	 * Layout: announcement, header, drawers, footer
	 * ---------------------------------------------------------------- */
	var page = d.body.getAttribute('data-page') || '';
	var minimal = page === 'checkout';

	function searchForm(id, cls) {
		return '<form role="search" class="vx-search ' + (cls || '') + '" action="shop.html" method="get" data-vx-search>' +
			'<label class="screen-reader-text" for="' + id + '">Search products</label>' + icon('search', 18, 'vx-search__icon') +
			'<input type="search" id="' + id + '" class="vx-search__input" name="q" placeholder="Search phones, laptops, headphones…" autocomplete="off" value="' + esc(page === 'shop' ? (VX.param('q') || '') : '') + '">' +
			'<button type="submit" class="vx-search__submit">Search</button>' +
			'<div class="vx-search__results" role="listbox" hidden></div></form>';
	}
	function logo() {
		return '<div class="vx-logo"><a class="vx-wordmark" href="index.html" rel="home"><span class="vx-wordmark__mark">' + icon('zap', 18) + '</span><span class="vx-wordmark__text">' + esc(D.store.name) + '</span></a></div>';
	}
	function navLinks() {
		var items = [['Home', 'index.html', 'home'], ['Shop', 'shop.html', 'shop'], ['New Arrivals', 'shop.html?sort=latest', ''], ['Best Sellers', 'shop.html?sort=popular', ''], ['Deals', 'shop.html?sale=1', '']];
		return '<ul class="vx-menu">' + items.map(function (i) {
			return '<li class="menu-item' + (i[2] && i[2] === page ? ' current-menu-item' : '') + '"><a href="' + i[1] + '">' + i[0] + '</a></li>';
		}).join('') + '</ul>';
	}
	function megaPanel() {
		var deal = VX.query('sale', 1)[0];
		return '<div class="vx-container vx-mega__inner"><div class="vx-mega__grid">' +
			D.categories.map(function (c) {
				var ap = byId[c.art];
				return '<div class="vx-mega__cat"><a class="vx-mega__cat-head" href="shop.html?cat=' + c.id + '">' +
					'<span class="vx-mega__thumb vx-art-thumb">' + (ap ? VX.art(ap) : '') + '</span>' +
					'<span><strong>' + esc(c.name) + '</strong><small>' + VX.catCount(c.id) + ' products</small></span></a></div>';
			}).join('') + '</div>' +
			(deal ? '<a class="vx-mega__promo" href="product.html?id=' + deal.id + '"><span class="vx-mega__promo-label">Deal of the week</span><span class="vx-mega__promo-img vx-art-thumb">' + VX.art(deal) + '</span><strong>' + esc(deal.name) + '</strong><span class="vx-price">' + VX.priceHTML(deal) + '</span></a>' : '') +
			'</div><div class="vx-container vx-mega__foot"><a class="vx-link-arrow" href="shop.html">Browse all products ' + icon('arrow-right', 16) + '</a><a class="vx-link-arrow" href="shop.html?sale=1">Today’s deals ' + icon('arrow-right', 16) + '</a></div>';
	}

	function renderHeader() {
		var slot = $('#vx-header-slot');
		if (!slot) { return; }
		var ann = D.store.announcements.map(function (a, i) {
			return '<p class="vx-announce__item' + (i === 0 ? ' is-active' : '') + '">' + icon(a.icon, 15) + '<span>' + esc(a.text) + '</span></p>';
		}).join('');
		var html = '';
		if (!minimal) {
			html += '<div class="vx-announce" role="region" aria-label="Store announcements"><div class="vx-container vx-announce__inner" data-vx-ticker>' + ann + '</div></div>';
		}
		html += '<header class="vx-header' + (minimal ? ' vx-header--minimal' : '') + '" id="vx-header"><div class="vx-container vx-header__inner">';
		if (minimal) {
			html += logo() + '<p class="vx-secure-badge">' + icon('lock', 18) + ' Secure checkout</p><a class="vx-link-arrow vx-back-to-cart" href="cart.html">' + icon('chevron-left', 16) + ' Back to cart</a>';
		} else {
			var onCart = page === 'cart';
			html += '<button type="button" class="vx-icon-btn vx-header__burger" data-vx-toggle="vx-menu-drawer" aria-controls="vx-menu-drawer" aria-expanded="false" aria-label="Open menu">' + icon('menu', 22) + '</button>' +
				logo() +
				'<nav class="vx-nav" aria-label="Primary"><div class="vx-mega" data-vx-mega><button type="button" class="vx-nav__cats" aria-expanded="false" aria-controls="vx-mega-panel">' + icon('grid', 18) + '<span>Categories</span>' + icon('chevron-down', 16, 'vx-nav__chev') + '</button>' +
				'<div class="vx-mega__panel" id="vx-mega-panel">' + megaPanel() + '</div></div>' + navLinks() + '</nav>' +
				searchForm('vx-search-desktop', 'vx-search--header') +
				'<div class="vx-header__actions">' +
					'<button type="button" class="vx-icon-btn vx-header__search-btn" data-vx-toggle="vx-search-overlay" aria-controls="vx-search-overlay" aria-expanded="false" aria-label="Search">' + icon('search', 21) + '</button>' +
					'<a class="vx-icon-btn vx-header__account" href="account.html" aria-label="My account">' + icon('user', 21) + '</a>' +
					'<a class="vx-icon-btn" href="wishlist.html" aria-label="Wishlist">' + icon('heart', 21) + '<span class="vx-count vx-wishlist-count" data-count="0">0</span></a>' +
					'<a class="vx-icon-btn vx-header__cart" href="cart.html" ' + (onCart ? '' : 'data-vx-toggle="vx-cart-drawer" aria-controls="vx-cart-drawer" aria-expanded="false"') + ' aria-label="Cart">' + icon('bag', 22) + '<span class="vx-count vx-cart-count" data-count="0">0</span></a>' +
				'</div>';
		}
		html += '</div></header>';

		if (!minimal) {
			html += '<aside class="vx-panel vx-drawer vx-drawer--left" id="vx-menu-drawer" aria-hidden="true" aria-label="Menu"><div class="vx-drawer__head">' + logo() +
				'<button type="button" class="vx-icon-btn" data-vx-close aria-label="Close menu">' + icon('close', 22) + '</button></div><div class="vx-drawer__body">' +
				searchForm('vx-search-drawer') + navLinks().replace('vx-menu', 'vx-menu vx-menu--stack') +
				'<p class="vx-drawer__label">Shop by category</p><ul class="vx-drawer__cats">' +
				D.categories.map(function (c) {
					var ap = byId[c.art];
					return '<li><a href="shop.html?cat=' + c.id + '"><span class="vx-drawer__cat-img vx-art-thumb">' + (ap ? VX.art(ap) : '') + '</span><span>' + esc(c.name) + '</span>' + icon('chevron-right', 16) + '</a></li>';
				}).join('') + '</ul>' +
				'<div class="vx-drawer__account"><a class="vx-btn vx-btn--dark vx-btn--block" href="account.html">' + icon('user', 18) + ' My account</a><a class="vx-btn vx-btn--ghost vx-btn--block" href="wishlist.html">' + icon('heart', 18) + ' Wishlist</a></div></div></aside>' +
				'<div class="vx-panel vx-search-overlay" id="vx-search-overlay" aria-hidden="true" role="dialog" aria-label="Search"><div class="vx-container vx-search-overlay__inner">' + searchForm('vx-search-overlay-input', 'vx-search--overlay') +
				'<button type="button" class="vx-icon-btn" data-vx-close aria-label="Close search">' + icon('close', 22) + '</button></div></div>' +
				'<aside class="vx-panel vx-drawer vx-drawer--right vx-cart-drawer" id="vx-cart-drawer" aria-hidden="true" aria-label="Shopping cart"><div class="vx-drawer__head"><h2 class="vx-drawer__title">Your cart <span class="vx-count vx-cart-count is-static" data-count="0">0</span></h2>' +
				'<button type="button" class="vx-icon-btn" data-vx-close aria-label="Close cart">' + icon('close', 22) + '</button></div><div class="vx-drawer__body" id="vx-mini-cart"></div></aside>' +
				'<div class="vx-backdrop" data-vx-close></div>';
		}
		slot.outerHTML = html;
	}

	function renderFooter() {
		var slot = $('#vx-footer-slot');
		if (!slot) { return; }
		var s = D.store;
		var html;
		if (minimal) {
			html = '<footer class="vx-footer vx-footer--minimal"><div class="vx-container vx-footer__bottom"><p class="vx-footer__copy">&copy; ' + new Date().getFullYear() + ' ' + esc(s.name) + '</p>' +
				'<p class="vx-secure-note">' + icon('lock', 16) + ' Your details are encrypted and never shared.</p></div></footer>';
		} else {
			var col = function (title, links) {
				return '<nav class="vx-footer__col" aria-label="' + title + '"><h2 class="vx-footer__title">' + title + '</h2><ul>' +
					links.map(function (l) { return '<li><a href="' + l[1] + '">' + l[0] + '</a></li>'; }).join('') + '</ul></nav>';
			};
			html = '<footer class="vx-footer"><div class="vx-container"><div class="vx-footer__top"><div class="vx-footer__brand">' + logo() +
				'<p>Premium electronics, carefully curated. Genuine products, official warranty and expert support — delivered fast.</p>' +
				'<ul class="vx-footer__contact"><li>' + icon('headset', 18) + '<a href="tel:' + esc(s.phone.replace(/[^0-9+]/g, '')) + '">' + esc(s.phone) + '</a></li><li>' + icon('mail', 18) + '<a href="mailto:' + esc(s.email) + '">' + esc(s.email) + '</a></li></ul>' +
				'<ul class="vx-social">' + Object.keys(s.social).map(function (k) {
					return '<li><a href="' + esc(s.social[k]) + '" target="_blank" rel="noopener" aria-label="' + k + '">' + icon(k, 18) + '</a></li>';
				}).join('') + '</ul></div>' +
				col('Shop', [['All products', 'shop.html'], ['New arrivals', 'shop.html?sort=latest'], ['Best sellers', 'shop.html?sort=popular'], ['Deals', 'shop.html?sale=1']]) +
				col('Customer care', [['My account', 'account.html'], ['Order history', 'account.html#orders'], ['Cart', 'cart.html'], ['Wishlist', 'wishlist.html']]) +
				col('Categories', D.categories.slice(0, 5).map(function (c) { return [esc(c.name), 'shop.html?cat=' + c.id]; })) +
				'</div><div class="vx-footer__bottom"><p class="vx-footer__copy">&copy; ' + new Date().getFullYear() + ' ' + esc(s.name) + '. All rights reserved.</p>' +
				'<ul class="vx-payments" aria-label="Accepted payment methods"><li>VISA</li><li>Mastercard</li><li>AMEX</li><li>PayPal</li><li>Apple Pay</li></ul></div></div></footer>';
		}
		html += '<div class="vx-panel vx-modal" id="vx-quickview" aria-hidden="true" role="dialog" aria-modal="true" aria-label="Quick view"><div class="vx-modal__dialog">' +
			'<button type="button" class="vx-icon-btn vx-modal__close" data-vx-close aria-label="Close">' + icon('close', 22) + '</button><div class="vx-quickview__body"></div></div></div>' +
			'<div class="vx-toasts" aria-live="polite"></div>';
		if (minimal) { html += '<div class="vx-backdrop" data-vx-close></div>'; }
		slot.outerHTML = html;
	}

	/* ------------------------------------------------------------------
	 * Panels
	 * ---------------------------------------------------------------- */
	var lastFocus = null;
	function setExpanded(id, v) { $$('[aria-controls="' + id + '"]').forEach(function (el) { el.setAttribute('aria-expanded', v ? 'true' : 'false'); }); }
	var openPanel = VX.openPanel = function (el, trigger) {
		if (!el) { return; }
		closeAll(true);
		lastFocus = trigger || d.activeElement;
		el.classList.add('is-open');
		el.setAttribute('aria-hidden', 'false');
		d.body.classList.add('vx-lock');
		var bd = $('.vx-backdrop');
		if (bd) { bd.classList.add('is-on'); }
		setExpanded(el.id, true);
		var f = el.querySelector('input[type="search"], .vx-modal__close, [data-vx-close], a, button');
		if (f) { setTimeout(function () { try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); } }, 80); }
	};
	var closeAll = VX.closeAll = function (silent) {
		$$('.vx-panel.is-open').forEach(function (el) {
			el.classList.remove('is-open');
			el.setAttribute('aria-hidden', el.classList.contains('vx-filters') ? 'false' : 'true');
			setExpanded(el.id, false);
		});
		d.body.classList.remove('vx-lock');
		var bd = $('.vx-backdrop');
		if (bd) { bd.classList.remove('is-on'); }
		if (!silent && lastFocus && lastFocus.focus) { lastFocus.focus(); lastFocus = null; }
	};

	/* ------------------------------------------------------------------
	 * Toasts
	 * ---------------------------------------------------------------- */
	var toast = VX.toast = function (html, type) {
		var wrap = $('.vx-toasts');
		if (!wrap) { return; }
		var el = d.createElement('div');
		el.className = 'vx-toast' + (type ? ' vx-toast--' + type : '');
		el.setAttribute('role', 'status');
		el.innerHTML = html;
		wrap.appendChild(el);
		while (wrap.children.length > 3) { wrap.removeChild(wrap.firstChild); }
		requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('is-in'); }); });
		setTimeout(function () {
			el.classList.remove('is-in');
			setTimeout(function () { if (el.parentNode) { el.parentNode.removeChild(el); } }, 400);
		}, 3600);
	};
	var okIcon = '<span class="vx-toast__icon">' + icon('check', 16) + '</span>';
	var heartIcon = '<span class="vx-toast__icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="#fff" aria-hidden="true">' + ICONS.heart + '</svg></span>';

	/* ------------------------------------------------------------------
	 * Mini cart & counts
	 * ---------------------------------------------------------------- */
	VX.cartItemArt = function (i) { return VX.art(byId[i.id], i.color); };
	function renderMiniCart() {
		var box = $('#vx-mini-cart');
		if (!box) { return; }
		var items = cart.items();
		if (!items.length) {
			box.innerHTML = '<div class="vx-mini-empty">' + icon('bag', 40) + '</div><p class="woocommerce-mini-cart__empty-message">Your cart is empty.</p><div class="vx-mini__cta"><a class="vx-btn vx-btn--primary vx-btn--block" href="shop.html">Start shopping</a></div>';
			return;
		}
		var t = cart.totals();
		var left = D.store.freeShippingOver - t.subtotal;
		var pct = Math.min(100, t.subtotal / D.store.freeShippingOver * 100);
		box.innerHTML =
			'<div class="vx-ship-meter"><p>' + (left > 0 ? 'You’re <b>' + money(left) + '</b> away from free delivery' : icon('truck', 16) + ' <b>You’ve unlocked free delivery!</b>') + '</p><div class="vx-ship-meter__bar"><span style="width:' + pct + '%"></span></div></div>' +
			'<ul class="vx-mini">' + items.map(function (i) {
				var p = byId[i.id];
				return '<li class="vx-mini__item" data-key="' + esc(i.key) + '">' +
					'<a class="vx-mini__img vx-art-thumb" href="product.html?id=' + p.id + '">' + VX.cartItemArt(i) + '</a>' +
					'<div class="vx-mini__info"><a class="vx-mini__name" href="product.html?id=' + p.id + '">' + esc(p.name) + '</a>' +
					'<p class="vx-mini__meta">' + esc([i.color, i.opt].filter(Boolean).join(' · ')) + '</p>' +
					'<div class="vx-mini__row"><div class="quantity vx-qty vx-qty--sm"><button type="button" class="vx-qty-btn" data-cart-qty="-1" aria-label="Decrease quantity">' + icon('minus', 14) + '</button><input class="qty" type="number" value="' + i.qty + '" min="1" max="' + p.stock + '" aria-label="Quantity" data-cart-input><button type="button" class="vx-qty-btn" data-cart-qty="1" aria-label="Increase quantity">' + icon('plus', 14) + '</button></div>' +
					'<strong class="vx-mini__price">' + money(cart.line(i)) + '</strong></div></div>' +
					'<button type="button" class="vx-mini__remove" data-cart-remove aria-label="Remove ' + esc(p.name) + '">' + icon('trash', 16) + '</button></li>';
			}).join('') + '</ul>' +
			'<div class="vx-mini__foot"><p class="woocommerce-mini-cart__total"><strong>Subtotal</strong> <span class="amount">' + money(t.subtotal) + '</span></p>' +
			'<p class="vx-mini__note">Shipping & discounts calculated at checkout.</p>' +
			'<p class="woocommerce-mini-cart__buttons"><a class="button" href="cart.html">View cart</a><a class="button checkout" href="checkout.html">Checkout</a></p></div>';
	}
	function updateCounts() {
		var c = cart.count(), w = wish.ids().length;
		$$('.vx-cart-count').forEach(function (el) { el.textContent = c; el.setAttribute('data-count', c); });
		$$('.vx-wishlist-count').forEach(function (el) { el.textContent = w; el.setAttribute('data-count', w); });
	}
	VX.syncWishButtons = function (root) {
		var ids = wish.ids();
		$$('[data-wish]', root).forEach(function (b) {
			var on = ids.indexOf(b.getAttribute('data-wish')) > -1;
			b.classList.toggle('is-active', on);
			b.setAttribute('aria-pressed', on ? 'true' : 'false');
		});
	};
	function bump(sel) { $$(sel).forEach(function (c) { c.classList.remove('is-bump'); void c.offsetWidth; c.classList.add('is-bump'); }); }

	VX.on('vx:cart', function () { updateCounts(); renderMiniCart(); });
	VX.on('vx:wish', function () { updateCounts(); VX.syncWishButtons(); });
	window.addEventListener('storage', function (e) {
		if (e.key === 'vx_cart' || e.key === 'vx_coupon') { emit('vx:cart'); }
		if (e.key === 'vx_wishlist') { emit('vx:wish'); }
	});

	/* Add-to-cart feedback shared by all pages */
	VX.addToCart = function (id, qty, color, opt, btn) {
		var p = byId[id];
		if (!cart.add(id, qty || 1, color, opt)) { toast('<span class="vx-toast__icon">' + icon('close', 16) + '</span><span>Sorry, this item is out of stock.</span>', 'error'); return; }
		if (btn) {
			btn.classList.add('is-added');
			setTimeout(function () { btn.classList.remove('is-added'); }, 1800);
		}
		bump('.vx-cart-count');
		var drawer = $('#vx-cart-drawer');
		if (drawer && page !== 'cart') {
			setTimeout(function () { openPanel(drawer, $('.vx-header__cart')); }, 220);
		} else {
			toast(okIcon + '<span><b>' + esc(p.name) + '</b> added to your cart</span><a href="cart.html">View</a>');
		}
	};

	/* ------------------------------------------------------------------
	 * Quick view
	 * ---------------------------------------------------------------- */
	VX.optionsUI = function (p, state, idp) {
		var html = '';
		if (p.colors && p.colors.length) {
			html += '<div class="vx-opt"><p class="vx-opt__label">Colour <span class="vx-attr-value">— ' + esc(state.color) + '</span></p><div class="vx-swatches vx-swatches--color" role="radiogroup" aria-label="Colour">' +
				p.colors.map(function (c) {
					var on = c.name === state.color;
					return '<button type="button" class="vx-swatch' + (on ? ' is-active' : '') + '" role="radio" aria-checked="' + on + '" data-color="' + esc(c.name) + '"><span class="vx-swatch__dot" style="background:' + esc(c.hex) + '"></span><span class="vx-swatch__label">' + esc(c.name) + '</span></button>';
				}).join('') + '</div></div>';
		}
		if (p.options) {
			html += '<div class="vx-opt"><p class="vx-opt__label">' + esc(p.options.label) + '</p><div class="vx-swatches" role="radiogroup" aria-label="' + esc(p.options.label) + '">' +
				p.options.values.map(function (v) {
					var on = v.name === state.opt;
					return '<button type="button" class="vx-swatch' + (on ? ' is-active' : '') + '" role="radio" aria-checked="' + on + '" data-opt="' + esc(v.name) + '">' + esc(v.name) + (v.add ? ' <small>+' + money(v.add) + '</small>' : '') + '</button>';
				}).join('') + '</div></div>';
		}
		return html;
	};
	function openQuickView(id, trigger) {
		var p = byId[id];
		var modal = $('#vx-quickview');
		if (!p || !modal) { return; }
		var body = $('.vx-quickview__body', modal);
		var state = { color: p.colors && p.colors[0] ? p.colors[0].name : '', opt: p.options ? p.options.values[0].name : '', view: 0 };
		var r = VX.rating(p.id);
		var draw = function () {
			body.innerHTML = '<div class="vx-qv" data-vx-name="' + esc(p.name) + '"><div class="vx-qv__gallery"><div class="vx-qv__main vx-art-stage">' + VX.art(p, state.color, state.view) + '</div>' +
				'<div class="vx-qv__thumbs">' + [0, 3, 2, 1].map(function (v) {
					return '<button type="button" class="vx-qv__thumb' + (v === state.view ? ' is-active' : '') + '" data-qv-view="' + v + '" aria-label="Image view">' + VX.art(p, state.color, v) + '</button>';
				}).join('') + '</div></div>' +
				'<div class="vx-qv__info"><p class="vx-single-brand">' + esc(p.brand) + '</p><h2 class="vx-qv__title">' + esc(p.name) + '</h2>' +
				'<div class="vx-qv__rating">' + VX.stars(r.avg, r.count) + '</div><div class="vx-qv__price">' + VX.priceHTML(p, state.opt) + '</div>' + VX.availability(p) +
				'<div class="vx-qv__desc"><p>' + esc(p.short) + '</p></div>' + VX.optionsUI(p, state) +
				'<div class="vx-qv__actions">' + (p.stock
					? '<div class="quantity vx-qty"><button type="button" class="vx-qty-btn" data-step="-1" aria-label="Decrease quantity">' + icon('minus', 16) + '</button><input class="qty" type="number" value="1" min="1" max="' + p.stock + '" aria-label="Quantity"><button type="button" class="vx-qty-btn" data-step="1" aria-label="Increase quantity">' + icon('plus', 16) + '</button></div>' +
					  '<button type="button" class="vx-btn vx-btn--primary vx-btn--lg vx-qv__add" data-qv-add>' + icon('cart-plus', 18) + ' Add to cart</button>'
					: '<span class="vx-btn vx-btn--ghost vx-btn--lg" aria-disabled="true">Sold out</span>') +
				'<button type="button" class="vx-icon-btn vx-icon-btn--outline vx-icon-btn--lg" data-wish="' + p.id + '" aria-pressed="false" aria-label="Save to wishlist">' + icon('heart', 20) + '</button></div>' +
				'<a class="vx-link-arrow" href="product.html?id=' + p.id + '">View full details ' + icon('arrow-right', 16) + '</a></div></div>';
			VX.syncWishButtons(body);
		};
		draw();
		body.onclick = function (e) {
			var c = e.target.closest('[data-color]'), o = e.target.closest('[data-opt]'), v = e.target.closest('[data-qv-view]');
			if (c) { state.color = c.getAttribute('data-color'); draw(); }
			if (o) { state.opt = o.getAttribute('data-opt'); draw(); }
			if (v) { state.view = Number(v.getAttribute('data-qv-view')); draw(); }
			if (e.target.closest('[data-qv-add]')) {
				var q = $('input.qty', body);
				VX.addToCart(p.id, Math.max(1, parseInt(q.value, 10) || 1), state.color, state.opt);
			}
		};
		openPanel(modal, trigger);
	}

	/* ------------------------------------------------------------------
	 * Global delegated interactions
	 * ---------------------------------------------------------------- */
	d.addEventListener('click', function (e) {
		var t;
		if ((t = e.target.closest('[data-vx-toggle]'))) {
			var target = d.getElementById(t.getAttribute('data-vx-toggle'));
			if (target) { e.preventDefault(); if (target.classList.contains('is-open')) { closeAll(); } else { openPanel(target, t); } }
			return;
		}
		if (e.target.closest('[data-vx-close]')) { e.preventDefault(); closeAll(); return; }
		if ((t = e.target.closest('[data-add]'))) { e.preventDefault(); VX.addToCart(t.getAttribute('data-add'), 1, null, null, t); return; }
		if ((t = e.target.closest('[data-quick]'))) { e.preventDefault(); openQuickView(t.getAttribute('data-quick'), t); return; }
		if ((t = e.target.closest('[data-wish]'))) {
			e.preventDefault();
			var id = t.getAttribute('data-wish');
			var added = wish.toggle(id);
			var p = byId[id];
			if (added) {
				t.classList.add('is-pop');
				setTimeout(function () { t.classList.remove('is-pop'); }, 500);
				toast(heartIcon + '<span>Saved to wishlist — <b>' + esc(p.name) + '</b></span><a href="wishlist.html">View</a>', 'wish');
			} else {
				toast(heartIcon + '<span>Removed from wishlist</span>', 'wish');
			}
			bump('.vx-wishlist-count');
			return;
		}
		/* Generic qty steppers (product page, quick view) */
		if ((t = e.target.closest('.vx-qty-btn[data-step]'))) {
			var input = $('input.qty', t.parentNode);
			var max = Number(input.max) || 99, min = Number(input.min) || 1;
			input.value = Math.min(max, Math.max(min, (parseInt(input.value, 10) || 1) + Number(t.getAttribute('data-step'))));
			input.dispatchEvent(new Event('change', { bubbles: true }));
			return;
		}
		/* Mini-cart / cart page qty + remove */
		if ((t = e.target.closest('[data-cart-qty]'))) {
			var li = t.closest('[data-key]');
			var it = cart.items().filter(function (i) { return i.key === li.getAttribute('data-key'); })[0];
			if (it) { cart.setQty(it.key, it.qty + Number(t.getAttribute('data-cart-qty'))); }
			return;
		}
		if ((t = e.target.closest('[data-cart-remove]'))) {
			var row = t.closest('[data-key]');
			var item = cart.items().filter(function (i) { return i.key === row.getAttribute('data-key'); })[0];
			cart.remove(row.getAttribute('data-key'));
			if (item) {
				toast(okIcon + '<span>Removed <b>' + esc(byId[item.id].name) + '</b></span><a href="#" data-undo=\'' + esc(JSON.stringify(item)) + '\'>Undo</a>');
			}
			return;
		}
		if ((t = e.target.closest('[data-undo]'))) {
			e.preventDefault();
			try {
				var u = JSON.parse(t.getAttribute('data-undo'));
				cart.add(u.id, u.qty, u.color, u.opt);
				t.closest('.vx-toast').remove();
			} catch (err) {}
		}
	});
	d.addEventListener('change', function (e) {
		if (e.target.matches('[data-cart-input]')) {
			var li = e.target.closest('[data-key]');
			cart.setQty(li.getAttribute('data-key'), parseInt(e.target.value, 10) || 1);
		}
	});
	d.addEventListener('keydown', function (e) {
		if (e.key === 'Escape') {
			closeAll();
			var m = $('[data-vx-mega]');
			if (m) { m.classList.remove('is-open'); }
			$$('.vx-search__results').forEach(function (r) { r.hidden = true; });
		}
	});

	/* ------------------------------------------------------------------
	 * Header behaviours
	 * ---------------------------------------------------------------- */
	function initHeader() {
		var header = $('#vx-header');
		if (header) {
			var ticking = false;
			var on = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); ticking = false; };
			window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(on); } }, { passive: true });
			on();
		}
		var mega = $('[data-vx-mega]');
		if (mega) {
			var btn = $('.vx-nav__cats', mega);
			btn.addEventListener('click', function (e) {
				e.stopPropagation();
				var open = !mega.classList.contains('is-open');
				mega.classList.toggle('is-open', open);
				btn.setAttribute('aria-expanded', open ? 'true' : 'false');
			});
			d.addEventListener('click', function (e) { if (!e.target.closest('[data-vx-mega]')) { mega.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); } });
			mega.addEventListener('mouseleave', function () { mega.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); });
		}
		var ticker = $('[data-vx-ticker]');
		if (ticker) {
			var items = $$('.vx-announce__item', ticker), idx = 0;
			if (items.length > 1) {
				setInterval(function () {
					if (!window.matchMedia('(max-width: 768px)').matches) { return; }
					var cur = items[idx];
					idx = (idx + 1) % items.length;
					cur.classList.remove('is-active');
					cur.classList.add('is-leaving');
					items[idx].classList.add('is-active');
					setTimeout(function () { cur.classList.remove('is-leaving'); }, 600);
				}, 4000);
			}
		}
	}

	/* Live search (client-side over the catalogue) */
	VX.search = function (q) {
		q = String(q || '').toLowerCase().trim();
		if (!q) { return D.products.slice(); }
		var terms = q.split(/\s+/);
		return D.products.filter(function (p) {
			var cat = VX.category(p.category);
			var hay = (p.name + ' ' + p.brand + ' ' + (cat ? cat.name : '') + ' ' + p.short + ' ' + (p.colors || []).map(function (c) { return c.name; }).join(' ')).toLowerCase();
			return terms.every(function (t) { return hay.indexOf(t) > -1; });
		});
	};
	function initSearch() {
		$$('[data-vx-search]').forEach(function (form) {
			var input = $('input[type="search"]', form), box = $('.vx-search__results', form), timer;
			input.addEventListener('input', function () {
				clearTimeout(timer);
				timer = setTimeout(function () {
					var q = input.value.trim();
					if (q.length < 2) { box.hidden = true; box.innerHTML = ''; return; }
					var res = VX.search(q).slice(0, 6);
					box.innerHTML = res.length ? res.map(function (p) {
						return '<a class="vx-search__item" role="option" href="product.html?id=' + p.id + '"><span class="vx-search__thumb vx-art-thumb">' + VX.art(p) + '</span><span><small>' + esc(p.brand) + '</small><strong>' + esc(p.name) + '</strong>' + VX.priceHTML(p) + '</span></a>';
					}).join('') + '<a class="vx-search__all" href="shop.html?q=' + encodeURIComponent(q) + '">View all results →</a>'
						: '<p class="vx-search__none">No products found for “' + esc(q) + '”</p>';
					box.hidden = false;
				}, 120);
			});
			input.addEventListener('keydown', function (e) {
				if (e.key === 'ArrowDown' && !box.hidden) { var a = $('a', box); if (a) { e.preventDefault(); a.focus(); } }
			});
			box.addEventListener('keydown', function (e) {
				var opts = $$('a', box), i = opts.indexOf(d.activeElement);
				if (e.key === 'ArrowDown') { e.preventDefault(); (opts[i + 1] || opts[0]).focus(); }
				if (e.key === 'ArrowUp') { e.preventDefault(); if (i <= 0) { input.focus(); } else { opts[i - 1].focus(); } }
			});
			d.addEventListener('click', function (e) { if (!form.contains(e.target)) { box.hidden = true; } });
		});
	}

	/* Reveal on scroll */
	var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
		entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
	}, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 }) : null;
	VX.reveal = function (root) {
		$$('.vx-reveal:not(.is-in)', root).forEach(function (el) { if (io) { io.observe(el); } else { el.classList.add('is-in'); } });
	};

	/* Rails */
	VX.rails = function (root) {
		$$('[data-vx-rail]', root).forEach(function (section) {
			var track = $('.vx-rail .products', section), prev = $('[data-dir="prev"]', section), next = $('[data-dir="next"]', section);
			if (!track || !prev || !next) { return; }
			var update = function () {
				prev.disabled = track.scrollLeft <= 4;
				next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
			};
			var step = function () { return Math.max(240, track.clientWidth * 0.85); };
			prev.onclick = function () { track.scrollBy({ left: -step(), behavior: 'smooth' }); };
			next.onclick = function () { track.scrollBy({ left: step(), behavior: 'smooth' }); };
			track.addEventListener('scroll', function () { requestAnimationFrame(update); }, { passive: true });
			window.addEventListener('resize', update);
			update();
		});
	};

	/* Section head helper */
	VX.sectionHead = function (o) {
		return '<div class="vx-section__head"><div class="vx-section__titles">' + (o.eyebrow ? '<p class="vx-eyebrow">' + esc(o.eyebrow) + '</p>' : '') +
			'<h2 class="vx-section__title"' + (o.id ? ' id="' + o.id + '"' : '') + '>' + esc(o.title) + '</h2>' + (o.text ? '<p class="vx-section__text">' + esc(o.text) + '</p>' : '') + '</div>' +
			'<div class="vx-section__tools">' + (o.link ? '<a class="vx-link-arrow" href="' + o.link + '">' + esc(o.linkLabel || 'View all') + ' ' + icon('arrow-right', 16) + '</a>' : '') +
			(o.rail ? '<div class="vx-rail-nav"><button type="button" class="vx-icon-btn vx-icon-btn--outline" data-dir="prev" aria-label="Previous">' + icon('chevron-left', 18) + '</button><button type="button" class="vx-icon-btn vx-icon-btn--outline" data-dir="next" aria-label="Next">' + icon('chevron-right', 18) + '</button></div>' : '') +
			'</div></div>';
	};

	/* Newsletter (stored locally; connect to your email provider in pages.js → see README) */
	VX.initNewsletter = function (root) {
		$$('[data-vx-newsletter]', root).forEach(function (form) {
			form.addEventListener('submit', function (e) {
				e.preventDefault();
				var email = $('input[type="email"]', form).value.trim();
				var msg = $('.vx-newsletter__msg', form);
				form.classList.remove('is-success', 'is-error');
				if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
					form.classList.add('is-error');
					msg.textContent = 'Please enter a valid email address.';
					return;
				}
				var list = store.get('subscribers', []);
				if (list.indexOf(email) === -1) { list.push(email); store.set('subscribers', list); }
				form.classList.add('is-success');
				msg.textContent = 'You’re in! Watch your inbox for our next drop.';
				form.reset();
			});
		});
	};

	/* Countdown */
	VX.countdown = function (root) {
		$$('[data-vx-countdown]', root).forEach(function (el) {
			var end = new Date(el.getAttribute('data-vx-countdown')).getTime();
			if (isNaN(end)) { return; }
			var u = { d: $('[data-u="d"]', el), h: $('[data-u="h"]', el), m: $('[data-u="m"]', el), s: $('[data-u="s"]', el) };
			var pad = function (n) { return (n < 10 ? '0' : '') + n; };
			var timer;
			var tick = function () {
				var s = Math.max(0, Math.floor((end - Date.now()) / 1000));
				u.d.textContent = pad(Math.floor(s / 86400));
				u.h.textContent = pad(Math.floor((s % 86400) / 3600));
				u.m.textContent = pad(Math.floor((s % 3600) / 60));
				u.s.textContent = pad(s % 60);
				if (!s && timer) { clearInterval(timer); }
			};
			tick();
			timer = setInterval(tick, 1000);
		});
	};

	/* ------------------------------------------------------------------
	 * Boot
	 * ---------------------------------------------------------------- */
	renderHeader();
	renderFooter();
	initHeader();
	initSearch();
	updateCounts();
	renderMiniCart();
	d.addEventListener('DOMContentLoaded', function () {
		VX.syncWishButtons();
		VX.reveal();
	});
})();
