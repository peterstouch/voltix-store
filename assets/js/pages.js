/**
 * Voltix page controllers. Each page sets <body data-page="..."> and gets its init below.
 */
(function () {
	'use strict';

	var VX = window.VX, D = window.VX_DATA, d = document;
	var $ = VX.$, $$ = VX.$$, esc = VX.esc, money = VX.money, icon = VX.icon;
	var page = d.body.getAttribute('data-page');

	function setMeta(title, desc) {
		if (title) { d.title = title + ' — ' + D.store.name; }
		if (desc) {
			var m = $('meta[name="description"]');
			if (m) { m.setAttribute('content', desc); }
		}
	}
	function crumbs(list) {
		return '<nav class="vx-breadcrumb" aria-label="Breadcrumb">' + list.map(function (c, i) {
			return (i ? '<span class="vx-breadcrumb__sep" aria-hidden="true">/</span>' : '') + (c[1] ? '<a href="' + c[1] + '">' + esc(c[0]) + '</a>' : '<span aria-current="page">' + esc(c[0]) + '</span>');
		}).join('') + '</nav>';
	}
	function flashEnd() {
		if (D.store.flashSaleEnds) { return new Date(D.store.flashSaleEnds); }
		var n = new Date(), end = new Date(n);
		end.setDate(n.getDate() + ((7 - n.getDay()) % 7));
		end.setHours(23, 59, 59, 0);
		return end;
	}

	/* ==================================================================
	 * HOME
	 * ================================================================ */
	function home() {
		var trending = VX.query('trending', 10);

		// Hero stage: main product + floating cards
		var stage = $('#hero-stage');
		if (stage && trending.length) {
			var main = trending[0];
			stage.insertAdjacentHTML('beforeend',
				'<a class="vx-hero__main" href="product.html?id=' + main.id + '" aria-label="' + esc(main.name) + '"><span class="vx-hero__img vx-art">' + VX.art(main) + '</span></a>' +
				trending.slice(1, 4).map(function (p, i) {
					return '<a class="vx-float vx-float--' + (i + 1) + '" href="product.html?id=' + p.id + '"><span class="vx-float__img vx-art-thumb">' + VX.art(p) + '</span><span class="vx-float__meta"><span class="vx-float__name">' + esc(p.name) + '</span><span class="vx-float__price">' + VX.priceHTML(p) + '</span></span></a>';
				}).join(''));
		}
		var stats = $('#hero-stats');
		if (stats) {
			stats.innerHTML = '<li><strong>' + D.products.length + '+</strong><span>Products</span></li><li><strong>' + VX.brands().length + '</strong><span>Top brands</span></li><li><strong>' + icon('shield', 20) + '</strong><span>Official warranty</span></li>';
		}

		// Categories
		var cats = $('#home-cats');
		if (cats) {
			cats.innerHTML = D.categories.slice(0, 6).map(function (c) {
				var p = VX.product(c.art);
				return '<li><a class="vx-cat" href="shop.html?cat=' + c.id + '"><span class="vx-cat__media vx-art-thumb">' + (p ? VX.art(p) : '') + '</span>' +
					'<span class="vx-cat__body"><span class="vx-cat__name">' + esc(c.name) + '</span><span class="vx-cat__count">' + VX.catCount(c.id) + ' products</span></span>' +
					'<span class="vx-cat__arrow">' + icon('arrow-up-right', 18) + '</span></a></li>';
			}).join('');
		}
		var brands = $('#home-brands');
		if (brands) {
			brands.innerHTML = VX.brands().map(function (b) { return '<li><a href="shop.html?brand=' + encodeURIComponent(VX.slug(b.name)) + '">' + esc(b.name) + '</a></li>'; }).join('');
		}

		var fill = function (sel, list, cls) { var el = $(sel); if (el) { el.innerHTML = VX.cards(list, cls); } };
		fill('#home-trending', trending, 'vx-rail__track');
		fill('#home-best', VX.query('best', 4), 'vx-ranked');
		fill('#home-latest', VX.query('latest', 8));

		// Promo banners use real catalogue products
		var sale = VX.query('sale', 1)[0], newest = VX.query('latest', 1)[0];
		var plate = function (p) { return p ? '<span class="vx-promo__plate vx-art">' + VX.art(p) + '</span>' : ''; };
		var m1 = $('#promo1-media'), m2 = $('#promo2-media');
		if (m1) { m1.innerHTML = plate(sale); }
		if (m2) { m2.innerHTML = plate(newest); }
		var cd = $('[data-vx-countdown]');
		if (cd) {
			var end = flashEnd();
			if (end.getTime() > Date.now()) { cd.setAttribute('data-vx-countdown', end.toISOString()); } else { cd.remove(); }
		}

		// Reviews
		var rv = $('#home-reviews');
		if (rv) {
			var all = VX.reviews().filter(function (r) { return r.rating >= 4; });
			var avgAll = VX.reviews();
			var avg = avgAll.length ? Math.round(avgAll.reduce(function (s, r) { return s + Number(r.rating); }, 0) / avgAll.length * 10) / 10 : 0;
			$('#home-score').innerHTML = '<strong>' + avg.toFixed(1) + '</strong><div>' + VX.stars(avg, null, 18) + '<small>Based on ' + avgAll.length + ' customer reviews</small></div>';
			rv.innerHTML = all.slice(0, 4).map(function (r) {
				var p = VX.product(r.product);
				return '<li class="vx-review">' + VX.stars(r.rating) + '<blockquote>' + esc(r.text) + '</blockquote><div class="vx-review__foot"><span class="vx-avatar" aria-hidden="true">' + esc(r.author.charAt(0)) + '</span><div><strong>' + esc(r.author) + '</strong>' +
					(r.verified ? '<span class="vx-review__verified">' + icon('badge-check', 14) + ' Verified buyer</span>' : '') +
					(p ? '<a href="product.html?id=' + p.id + '">' + esc(p.name) + '</a>' : '') + '</div></div></li>';
			}).join('');
		}

		VX.rails();
		VX.countdown();
		VX.initNewsletter();
	}

	/* ==================================================================
	 * SHOP
	 * ================================================================ */
	function shop() {
		var PAGE = 9;
		var params = new URLSearchParams(location.search);
		var list = function (k) { var v = params.get(k); return v ? v.split(',').filter(Boolean) : []; };
		var prices = D.products.map(function (p) { return p.sale || p.price; });
		var LO = Math.floor(Math.min.apply(null, prices)), HI = Math.ceil(Math.max.apply(null, prices));
		var state = {
			q: params.get('q') || '',
			cat: list('cat'),
			brand: list('brand'),
			stock: list('stock'),
			sale: params.get('sale') === '1',
			min: params.get('min') ? Number(params.get('min')) : LO,
			max: params.get('max') ? Number(params.get('max')) : HI,
			sort: params.get('sort') || 'featured',
			shown: PAGE
		};
		var brandList = VX.brands();
		var listEl = $('#shop-products');
		var viewKey = 'view';

		function writeURL() {
			var p = new URLSearchParams();
			if (state.q) { p.set('q', state.q); }
			if (state.cat.length) { p.set('cat', state.cat.join(',')); }
			if (state.brand.length) { p.set('brand', state.brand.join(',')); }
			if (state.stock.length) { p.set('stock', state.stock.join(',')); }
			if (state.sale) { p.set('sale', '1'); }
			if (state.min > LO) { p.set('min', state.min); }
			if (state.max < HI) { p.set('max', state.max); }
			if (state.sort !== 'featured') { p.set('sort', state.sort); }
			var qs = p.toString();
			history.replaceState(null, '', 'shop.html' + (qs ? '?' + qs : ''));
		}
		function matches(p, skip) {
			if (state.q && VX.search(state.q).indexOf(p) === -1) { return false; }
			if (skip !== 'cat' && state.cat.length && state.cat.indexOf(p.category) === -1) { return false; }
			if (skip !== 'brand' && state.brand.length && state.brand.indexOf(VX.slug(p.brand)) === -1) { return false; }
			if (state.stock.length) {
				var st = p.stock > 0 ? 'instock' : 'outofstock';
				if (state.stock.indexOf(st) === -1) { return false; }
			}
			if (state.sale && !p.sale) { return false; }
			var price = p.sale || p.price;
			if (price < state.min || price > state.max) { return false; }
			return true;
		}
		function sorted(arr) {
			var s = state.sort;
			return arr.slice().sort(function (a, b) {
				if (s === 'price-asc') { return (a.sale || a.price) - (b.sale || b.price); }
				if (s === 'price-desc') { return (b.sale || b.price) - (a.sale || a.price); }
				if (s === 'latest') { return a.date < b.date ? 1 : -1; }
				if (s === 'popular') { return b.sales - a.sales; }
				if (s === 'rating') { return VX.rating(b.id).avg - VX.rating(a.id).avg || VX.rating(b.id).count - VX.rating(a.id).count; }
				return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.sales - a.sales;
			});
		}
		function check(name, value, label, count, on) {
			return '<li><label class="vx-check"><input type="checkbox" name="' + name + '" value="' + esc(value) + '"' + (on ? ' checked' : '') + '><span class="vx-check__box">' + icon('check', 14) + '</span><span class="vx-check__label">' + esc(label) + '</span>' + (count != null ? '<span class="vx-check__count">' + count + '</span>' : '') + '</label></li>';
		}
		function group(title, body) {
			return '<details class="vx-filter" open><summary class="vx-filter__title">' + title + ' ' + icon('chevron-down', 16) + '</summary><div class="vx-filter__body">' + body + '</div></details>';
		}
		function renderFilters() {
			var el = $('#vx-filters');
			var catCounts = {}, brandCounts = {};
			D.products.forEach(function (p) {
				if (matches(p, 'cat')) { catCounts[p.category] = (catCounts[p.category] || 0) + 1; }
				if (matches(p, 'brand')) { brandCounts[VX.slug(p.brand)] = (brandCounts[VX.slug(p.brand)] || 0) + 1; }
			});
			el.innerHTML = '<div class="vx-filters__head"><h2 class="vx-filters__title">' + icon('filter', 18) + ' Filters</h2><button type="button" class="vx-icon-btn vx-filters__close" data-vx-close aria-label="Close filters">' + icon('close', 22) + '</button></div>' +
				'<form class="vx-filters__form" id="filters-form">' +
				group('Category', '<ul class="vx-checks">' + D.categories.map(function (c) { return check('cat', c.id, c.name, catCounts[c.id] || 0, state.cat.indexOf(c.id) > -1); }).join('') + '</ul>') +
				group('Brand', '<ul class="vx-checks">' + brandList.map(function (b) { var s = VX.slug(b.name); return check('brand', s, b.name, brandCounts[s] || 0, state.brand.indexOf(s) > -1); }).join('') + '</ul>') +
				group('Price', '<div class="vx-price-range" id="price-range"><div class="vx-price-range__track"><input type="range" min="' + LO + '" max="' + HI + '" value="' + state.min + '" step="1" aria-label="Minimum price" data-role="min"><input type="range" min="' + LO + '" max="' + HI + '" value="' + state.max + '" step="1" aria-label="Maximum price" data-role="max"></div>' +
					'<div class="vx-price-range__inputs"><label><span>$</span><input type="number" value="' + state.min + '" min="' + LO + '" max="' + HI + '" aria-label="Minimum price" data-num="min"></label><span class="vx-price-range__sep">–</span><label><span>$</span><input type="number" value="' + state.max + '" min="' + LO + '" max="' + HI + '" aria-label="Maximum price" data-num="max"></label></div></div>') +
				group('Availability', '<ul class="vx-checks">' + check('stock', 'instock', 'In stock', null, state.stock.indexOf('instock') > -1) + check('stock', 'outofstock', 'Out of stock', null, state.stock.indexOf('outofstock') > -1) + check('sale', '1', 'On sale', null, state.sale) + '</ul>') +
				'<div class="vx-filters__actions"><button type="button" class="vx-btn vx-btn--primary vx-btn--block vx-filters__apply" data-vx-close>Show results</button><button type="button" class="vx-btn vx-btn--ghost vx-btn--block" data-reset>Reset all</button></div></form>';
			paintRange();
		}
		function paintRange() {
			var w = $('#price-range');
			if (!w) { return; }
			var span = Math.max(1, HI - LO);
			w.style.setProperty('--a', ((state.min - LO) / span * 100) + '%');
			w.style.setProperty('--b', ((state.max - LO) / span * 100) + '%');
		}
		function chips() {
			var c = [];
			if (state.q) { c.push(['Search: “' + state.q + '”', 'q']); }
			state.cat.forEach(function (id) { var cat = VX.category(id); if (cat) { c.push([cat.name, 'cat', id]); } });
			state.brand.forEach(function (s) { var b = brandList.filter(function (x) { return VX.slug(x.name) === s; })[0]; if (b) { c.push([b.name, 'brand', s]); } });
			state.stock.forEach(function (s) { c.push([s === 'instock' ? 'In stock' : 'Out of stock', 'stock', s]); });
			if (state.sale) { c.push(['On sale', 'sale']); }
			if (state.min > LO || state.max < HI) { c.push([money(state.min) + ' – ' + money(state.max), 'price']); }
			return c;
		}
		function renderResults(keepShown) {
			if (!keepShown) { state.shown = PAGE; }
			var res = sorted(D.products.filter(function (p) { return matches(p); }));
			var cs = chips();
			$('#shop-count').textContent = res.length ? 'Showing ' + Math.min(res.length, state.shown) + ' of ' + res.length + ' products' : 'No products';
			$('#shop-chips').innerHTML = cs.length ? cs.map(function (c) {
				return '<li><a href="#" data-chip="' + c[1] + '" data-val="' + esc(c[2] || '') + '" aria-label="Remove filter ' + esc(c[0]) + '">' + esc(c[0]) + ' ' + icon('close', 14) + '</a></li>';
			}).join('') + '<li><a href="#" class="vx-active-filters__clear" data-reset>Clear all</a></li>' : '';
			var fc = $('#filter-count');
			if (fc) { fc.textContent = cs.length; fc.hidden = !cs.length; }

			if (!res.length) {
				listEl.innerHTML = '<div class="vx-empty">' + icon('search', 40) + '<h2>No products match your filters</h2><p>Try removing a filter or searching for something else.</p><button type="button" class="vx-btn vx-btn--dark" data-reset>Clear filters</button></div>';
				$('#shop-more').innerHTML = '';
				return;
			}
			var isList = VX.store.get(viewKey, 'grid') === 'list';
			listEl.innerHTML = VX.cards(res.slice(0, state.shown), isList ? 'is-list' : '');
			var more = $('#shop-more');
			if (res.length > state.shown) {
				var shown = Math.min(res.length, state.shown);
				more.innerHTML = '<p class="vx-loadmore__text">Showing <b>' + shown + '</b> of <b>' + res.length + '</b> products</p><div class="vx-loadmore__bar"><span style="width:' + Math.round(shown / res.length * 100) + '%"></span></div><button type="button" class="vx-btn vx-btn--ghost vx-btn--lg" data-more>Load more products</button>';
			} else {
				more.innerHTML = res.length > PAGE ? '<p class="vx-loadmore__text">You’ve seen all <b>' + res.length + '</b> products</p>' : '';
			}
			VX.syncWishButtons(listEl);
		}
		function title() {
			var t = 'Shop all products', desc = 'Browse premium smartphones, laptops, audio, wearables and accessories.';
			if (state.cat.length === 1) { var c = VX.category(state.cat[0]); if (c) { t = c.name; desc = 'Shop ' + c.name.toLowerCase() + ' from top brands with fast delivery and official warranty.'; } }
			if (state.sale && !state.cat.length) { t = 'Deals & offers'; desc = 'Limited-time prices on our most-loved tech.'; }
			if (state.q) { t = 'Results for “' + state.q + '”'; }
			$('#shop-title').textContent = t;
			$('#shop-desc').textContent = desc;
			var cl = [['Home', 'index.html']];
			if (t === 'Shop all products') { cl.push(['Shop', '']); } else { cl.push(['Shop', 'shop.html'], [t, '']); }
			$('#shop-crumbs').innerHTML = crumbs(cl);
			setMeta(t, desc);
		}
		function update() { writeURL(); renderFilters(); renderResults(); title(); }

		// Sort select
		var sortSel = $('#shop-sort');
		sortSel.value = state.sort;
		sortSel.addEventListener('change', function () { state.sort = sortSel.value; writeURL(); renderResults(); });

		// View toggle
		var setView = function (v) {
			VX.store.set(viewKey, v);
			$$('[data-view]').forEach(function (b) { var on = b.getAttribute('data-view') === v; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
			var ul = $('ul.products', listEl);
			if (ul) { ul.classList.toggle('is-list', v === 'list'); }
		};
		$$('[data-view]').forEach(function (b) { b.addEventListener('click', function () { setView(b.getAttribute('data-view')); }); });
		setView(VX.store.get(viewKey, 'grid'));

		// Filter interactions
		d.addEventListener('change', function (e) {
			var t = e.target;
			if (!t.closest('#filters-form')) { return; }
			if (t.type === 'checkbox') {
				var arr = t.name === 'cat' ? state.cat : t.name === 'brand' ? state.brand : t.name === 'stock' ? state.stock : null;
				if (arr) {
					var i = arr.indexOf(t.value);
					if (t.checked && i === -1) { arr.push(t.value); }
					if (!t.checked && i > -1) { arr.splice(i, 1); }
				}
				if (t.name === 'sale') { state.sale = t.checked; }
				update();
			}
			if (t.hasAttribute('data-num')) {
				var v = Math.max(LO, Math.min(HI, Number(t.value) || LO));
				if (t.getAttribute('data-num') === 'min') { state.min = Math.min(v, state.max); } else { state.max = Math.max(v, state.min); }
				update();
			}
			if (t.type === 'range') { update(); }
		});
		d.addEventListener('input', function (e) {
			var t = e.target;
			if (t.type !== 'range' || !t.closest('#price-range')) { return; }
			var w = $('#price-range');
			var rMin = $('[data-role="min"]', w), rMax = $('[data-role="max"]', w);
			var a = Number(rMin.value), b = Number(rMax.value);
			if (a > b) { if (t === rMin) { rMin.value = a = b; } else { rMax.value = b = a; } }
			state.min = a; state.max = b;
			$('[data-num="min"]', w).value = a;
			$('[data-num="max"]', w).value = b;
			paintRange();
			renderResults();
			writeURL();
		});
		d.addEventListener('click', function (e) {
			var t;
			if ((t = e.target.closest('[data-reset]'))) {
				e.preventDefault();
				state.q = ''; state.cat = []; state.brand = []; state.stock = []; state.sale = false; state.min = LO; state.max = HI;
				$$('[data-vx-search] input[type="search"]').forEach(function (i) { i.value = ''; });
				update();
			}
			if ((t = e.target.closest('[data-chip]'))) {
				e.preventDefault();
				var k = t.getAttribute('data-chip'), v = t.getAttribute('data-val');
				if (k === 'q') { state.q = ''; }
				if (k === 'cat') { state.cat.splice(state.cat.indexOf(v), 1); }
				if (k === 'brand') { state.brand.splice(state.brand.indexOf(v), 1); }
				if (k === 'stock') { state.stock.splice(state.stock.indexOf(v), 1); }
				if (k === 'sale') { state.sale = false; }
				if (k === 'price') { state.min = LO; state.max = HI; }
				update();
			}
			if (e.target.closest('[data-more]')) {
				var before = $$('li.vx-card', listEl).length;
				state.shown += PAGE;
				renderResults(true);
				$$('li.vx-card', listEl).slice(before).forEach(function (li) { li.classList.add('is-new-loaded'); });
				var next = $$('li.vx-card', listEl)[before];
				if (next) { next.querySelector('a').focus({ preventScroll: true }); }
			}
		});
		update();
	}

	/* ==================================================================
	 * PRODUCT
	 * ================================================================ */
	function product() {
		var root = $('#product-root');
		var p = VX.product(VX.param('id')) || D.products[0];
		var cat = VX.category(p.category);
		var state = { color: p.colors && p.colors[0] ? p.colors[0].name : '', opt: p.options ? p.options.values[0].name : '', view: 0, qty: 1, tab: 'description' };
		setMeta(p.name, p.short);

		// Product structured data (helps search engines when the page is rendered)
		var r0 = VX.rating(p.id);
		var ld = { '@context': 'https://schema.org', '@type': 'Product', name: p.name, brand: { '@type': 'Brand', name: p.brand }, description: p.short, sku: p.id,
			offers: { '@type': 'Offer', priceCurrency: D.store.currency, price: VX.unitPrice(p, state.opt), availability: p.stock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' } };
		if (r0.count) { ld.aggregateRating = { '@type': 'AggregateRating', ratingValue: r0.avg, reviewCount: r0.count }; }
		var s = d.createElement('script'); s.type = 'application/ld+json'; s.textContent = JSON.stringify(ld); d.head.appendChild(s);

		function gallery() {
			return '<div class="vx-gallery"><div class="vx-gallery__stage vx-art-stage" id="gallery-stage" data-zoom>' + VX.art(p, state.color, state.view) +
				'<div class="vx-gallery__badges">' + (VX.discount(p) ? '<span class="vx-badge vx-badge--sale">-' + VX.discount(p) + '%</span>' : '') + (VX.isNew(p) ? '<span class="vx-badge vx-badge--new">New</span>' : '') + '</div>' +
				'<button type="button" class="vx-icon-btn vx-product__wish" data-wish="' + p.id + '" aria-pressed="false" aria-label="Save to wishlist">' + icon('heart', 20) + '</button></div>' +
				'<div class="vx-gallery__thumbs" role="tablist" aria-label="Product images">' + [0, 3, 2, 1].map(function (v, i) {
					return '<button type="button" role="tab" class="vx-gallery__thumb' + (v === state.view ? ' is-active' : '') + '" data-view-n="' + v + '" aria-selected="' + (v === state.view) + '" aria-label="Image ' + (i + 1) + '">' + VX.art(p, state.color, v) + '</button>';
				}).join('') + '</div></div>';
		}
		function summary() {
			var r = VX.rating(p.id);
			return '<a class="vx-single-brand" href="shop.html?brand=' + VX.slug(p.brand) + '">' + esc(p.brand) + '</a>' +
				'<h1 class="product_title">' + esc(p.name) + '</h1>' +
				'<div class="woocommerce-product-rating">' + VX.stars(r.avg, null, 16) + '<a href="#tabs" class="woocommerce-review-link" data-goto-reviews>' + (r.count ? r.avg.toFixed(1) + ' · ' + r.count + ' review' + (r.count > 1 ? 's' : '') : 'Be the first to review') + '</a></div>' +
				'<div class="vx-product__price" id="product-price">' + VX.priceHTML(p, state.opt) + (p.sale ? '<span class="vx-save">Save ' + money(VX.regPrice(p, state.opt) - VX.unitPrice(p, state.opt)) + '</span>' : '') + '</div>' +
				VX.availability(p) +
				'<div class="woocommerce-product-details__short-description"><p>' + esc(p.short) + '</p>' +
				(p.highlights ? '<ul class="vx-highlights">' + p.highlights.map(function (h) { return '<li>' + icon('check', 16) + esc(h) + '</li>'; }).join('') + '</ul>' : '') + '</div>' +
				'<div id="product-options">' + VX.optionsUI(p, state) + '</div>' +
				'<form class="cart vx-cart-form" id="product-form">' +
				(p.stock
					? '<div class="quantity vx-qty"><button type="button" class="vx-qty-btn" data-step="-1" aria-label="Decrease quantity">' + icon('minus', 16) + '</button><input class="qty" id="product-qty" type="number" value="1" min="1" max="' + p.stock + '" inputmode="numeric" aria-label="Quantity"><button type="button" class="vx-qty-btn" data-step="1" aria-label="Increase quantity">' + icon('plus', 16) + '</button></div>' +
					  '<button type="submit" class="single_add_to_cart_button button vx-btn--primary" id="product-add">' + icon('cart-plus', 20) + ' Add to cart</button>' +
					  '<button type="button" class="vx-btn vx-btn--dark vx-btn--block vx-buy-now" id="product-buy">Buy now</button>'
					: '<button type="button" class="single_add_to_cart_button button" disabled>Sold out</button><p class="vx-muted vx-notify">This item is temporarily out of stock. Save it to your wishlist to find it easily later.</p>') +
				'</form>' +
				'<ul class="vx-trust"><li>' + icon('truck', 20) + '<span>Free express delivery on orders over ' + money(D.store.freeShippingOver) + '</span></li><li>' + icon('refresh', 20) + '<span>30-day hassle-free returns</span></li><li>' + icon('shield', 20) + '<span>2-year manufacturer warranty</span></li><li>' + icon('lock', 20) + '<span>Secure, encrypted checkout</span></li></ul>' +
				'<div class="product_meta"><span>SKU: <b>' + esc(p.id.toUpperCase()) + '</b></span><span>Category: <a href="shop.html?cat=' + p.category + '">' + esc(cat ? cat.name : '') + '</a></span><span>Brand: <a href="shop.html?brand=' + VX.slug(p.brand) + '">' + esc(p.brand) + '</a></span></div>';
		}
		function tabs() {
			var r = VX.rating(p.id), reviews = VX.reviews(p.id);
			var t = [['description', 'Description'], ['specs', 'Specifications'], ['reviews', 'Reviews (' + r.count + ')']];
			var panel = '';
			if (state.tab === 'description') {
				panel = '<div class="vx-desc"><p>' + esc(p.description) + '</p>' + (p.highlights ? '<h3>Key features</h3><ul class="vx-highlights">' + p.highlights.map(function (h) { return '<li>' + icon('check', 16) + esc(h) + '</li>'; }).join('') + '</ul>' : '') +
					'<h3>What’s in the box</h3><p>' + esc(p.name) + ', quick start guide, warranty card' + (/phone|laptop|tablet|headphones|earbuds|watch|speaker/.test(p.art) ? ', USB-C charging cable' : '') + '.</p></div>';
			} else if (state.tab === 'specs') {
				panel = '<table class="vx-specs"><tbody>' + p.specs.map(function (row) { return '<tr><th scope="row">' + esc(row[0]) + '</th><td>' + esc(row[1]) + '</td></tr>'; }).join('') +
					(p.colors ? '<tr><th scope="row">Colours</th><td>' + p.colors.map(function (c) { return esc(c.name); }).join(', ') + '</td></tr>' : '') +
					(p.options ? '<tr><th scope="row">' + esc(p.options.label) + '</th><td>' + p.options.values.map(function (v) { return esc(v.name); }).join(', ') + '</td></tr>' : '') + '</tbody></table>';
			} else {
				var dist = [5, 4, 3, 2, 1].map(function (n) { var c = reviews.filter(function (x) { return Number(x.rating) === n; }).length; return [n, c]; });
				panel = '<div class="vx-reviews-tab"><div class="vx-reviews-tab__summary"><div class="vx-reviews__score"><strong>' + (r.count ? r.avg.toFixed(1) : '–') + '</strong><div>' + VX.stars(r.avg, null, 18) + '<small>' + r.count + ' review' + (r.count === 1 ? '' : 's') + '</small></div></div>' +
					'<ul class="vx-dist">' + dist.map(function (x) { return '<li><span>' + x[0] + '★</span><span class="vx-dist__bar"><span style="width:' + (r.count ? x[1] / r.count * 100 : 0) + '%"></span></span><span>' + x[1] + '</span></li>'; }).join('') + '</ul></div>' +
					'<div class="vx-reviews-tab__list">' + (reviews.length ? '<ol class="commentlist">' + reviews.map(function (rv) {
						return '<li><div class="comment_container"><span class="vx-avatar" aria-hidden="true">' + esc(rv.author.charAt(0)) + '</span><div class="comment-text">' + VX.stars(rv.rating) +
							'<p class="meta"><strong>' + esc(rv.author) + '</strong>' + (rv.verified ? ' <em class="woocommerce-review__verified">· Verified buyer</em>' : '') + ' · <time>' + new Date(rv.date).toLocaleDateString(D.store.locale, { year: 'numeric', month: 'short', day: 'numeric' }) + '</time></p>' +
							'<div class="description"><p>' + esc(rv.text) + '</p></div></div></div></li>';
					}).join('') + '</ol>' : '<p class="woocommerce-noreviews">There are no reviews yet.</p>') +
					'<div id="review_form_wrapper"><form class="vx-review-form" id="review-form" novalidate><span id="reply-title">' + (reviews.length ? 'Write a review' : 'Be the first to review “' + esc(p.name) + '”') + '</span>' +
					'<fieldset class="vx-star-input"><legend>Your rating *</legend>' + [5, 4, 3, 2, 1].map(function (n) { return '<input type="radio" id="rate-' + n + '" name="rating" value="' + n + '"><label for="rate-' + n + '" title="' + n + ' stars">' + n + ' stars</label>'; }).join('') + '</fieldset>' +
					'<p class="form-row"><label for="rv-text">Your review *</label><textarea id="rv-text" name="text" rows="4" required minlength="10"></textarea></p>' +
					'<p class="form-row"><label for="rv-name">Name *</label><input class="input-text" id="rv-name" name="author" required value="' + esc((VX.account.current() || {}).name || '') + '"></p>' +
					'<p class="vx-form-error" role="alert" hidden></p><button type="submit" class="button">Submit review</button></form></div></div></div>';
			}
			return '<div class="woocommerce-tabs" id="tabs"><ul class="tabs" role="tablist">' + t.map(function (x) {
				return '<li class="' + (x[0] === state.tab ? 'active' : '') + '" role="presentation"><a href="#tabs" role="tab" aria-selected="' + (x[0] === state.tab) + '" data-tab="' + x[0] + '">' + x[1] + '</a></li>';
			}).join('') + '</ul><div class="woocommerce-Tabs-panel" role="tabpanel">' + panel + '</div></div>';
		}
		var related = D.products.filter(function (x) { return x.id !== p.id && x.category === p.category; });
		if (related.length < 4) { related = related.concat(VX.query('best').filter(function (x) { return x.id !== p.id && related.indexOf(x) === -1; })).slice(0, 4); }

		root.innerHTML = '<div class="vx-container vx-product-crumbs">' + crumbs([['Home', 'index.html'], ['Shop', 'shop.html'], [cat ? cat.name : 'Products', 'shop.html?cat=' + p.category], [p.name, '']]) + '</div>' +
			'<div class="vx-product vx-container"><div class="vx-product__top"><div class="vx-product__gallery" id="product-gallery">' + gallery() + '</div>' +
			'<div class="vx-product__summary" id="product-summary">' + summary() + '</div></div>' +
			'<div class="vx-product__details"><div id="product-tabs">' + tabs() + '</div>' +
			'<section class="related products"><h2>You may also like</h2>' + VX.cards(related.slice(0, 4)) + '</section></div></div>' +
			(p.stock ? '<div class="vx-satc" aria-hidden="true"><div class="vx-container vx-satc__inner"><div class="vx-satc__media vx-art-thumb">' + VX.art(p, state.color) + '</div><div class="vx-satc__info"><p class="vx-satc__title">' + esc(p.name) + '</p><div class="vx-satc__price">' + VX.priceHTML(p, state.opt) + '</div></div><button type="button" class="vx-btn vx-btn--primary vx-satc__btn" tabindex="-1">' + icon('cart-plus', 18) + '<span>Add to cart</span></button></div></div>' : '');

		function refresh(parts) {
			if (parts.indexOf('gallery') > -1) { $('#product-gallery').innerHTML = gallery(); }
			if (parts.indexOf('options') > -1) {
				$('#product-options').innerHTML = VX.optionsUI(p, state);
				$('#product-price').innerHTML = VX.priceHTML(p, state.opt) + (p.sale ? '<span class="vx-save">Save ' + money(VX.regPrice(p, state.opt) - VX.unitPrice(p, state.opt)) + '</span>' : '');
				var sp = $('.vx-satc__price'); if (sp) { sp.innerHTML = VX.priceHTML(p, state.opt); }
				var sm = $('.vx-satc__media'); if (sm) { sm.innerHTML = VX.art(p, state.color); }
			}
			if (parts.indexOf('tabs') > -1) { $('#product-tabs').innerHTML = tabs(); }
			VX.syncWishButtons(root);
		}

		root.addEventListener('click', function (e) {
			var t;
			if ((t = e.target.closest('[data-view-n]'))) { state.view = Number(t.getAttribute('data-view-n')); refresh(['gallery']); }
			if ((t = e.target.closest('#product-options [data-color]'))) { state.color = t.getAttribute('data-color'); refresh(['gallery', 'options']); }
			if ((t = e.target.closest('#product-options [data-opt]'))) { state.opt = t.getAttribute('data-opt'); refresh(['options']); }
			if ((t = e.target.closest('[data-tab]'))) { e.preventDefault(); state.tab = t.getAttribute('data-tab'); refresh(['tabs']); }
			if (e.target.closest('[data-goto-reviews]')) { e.preventDefault(); state.tab = 'reviews'; refresh(['tabs']); $('#tabs').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
			if (e.target.closest('#product-buy')) {
				VX.cart.add(p.id, Math.max(1, parseInt($('#product-qty').value, 10) || 1), state.color, state.opt);
				location.href = 'checkout.html';
			}
			if (e.target.closest('.vx-satc__btn')) { VX.addToCart(p.id, Math.max(1, parseInt(($('#product-qty') || {}).value, 10) || 1), state.color, state.opt); }
		});
		root.addEventListener('submit', function (e) {
			if (e.target.id === 'product-form') {
				e.preventDefault();
				VX.addToCart(p.id, Math.max(1, parseInt($('#product-qty').value, 10) || 1), state.color, state.opt, $('#product-add'));
			}
			if (e.target.id === 'review-form') {
				e.preventDefault();
				var f = e.target, err = $('.vx-form-error', f);
				var rating = (f.querySelector('input[name="rating"]:checked') || {}).value;
				var text = f.text.value.trim(), author = f.author.value.trim();
				if (!rating || text.length < 10 || !author) {
					err.textContent = !rating ? 'Please choose a star rating.' : !author ? 'Please enter your name.' : 'Please write at least a sentence (10+ characters).';
					err.hidden = false;
					return;
				}
				var list = VX.store.get('reviews', []);
				list.push({ product: p.id, author: author, rating: Number(rating), text: text, date: new Date().toISOString().slice(0, 10), verified: false });
				VX.store.set('reviews', list);
				refresh(['tabs']);
				$('#product-summary').innerHTML = summary();
				VX.toast('<span class="vx-toast__icon">' + icon('check', 16) + '</span><span>Thanks! Your review has been posted.</span>');
			}
		});

		// Hover zoom on the main image
		root.addEventListener('mousemove', function (e) {
			var st = e.target.closest('[data-zoom]');
			if (!st || window.matchMedia('(hover: none)').matches) { return; }
			var rc = st.getBoundingClientRect();
			st.style.setProperty('--zx', ((e.clientX - rc.left) / rc.width * 100) + '%');
			st.style.setProperty('--zy', ((e.clientY - rc.top) / rc.height * 100) + '%');
			st.classList.add('is-zoom');
		});
		root.addEventListener('mouseout', function (e) {
			var st = e.target.closest('[data-zoom]');
			if (st && !st.contains(e.relatedTarget)) { st.classList.remove('is-zoom'); }
		});

		// Sticky add to cart
		var satc = $('.vx-satc', root), form = $('#product-form');
		if (satc && form && 'IntersectionObserver' in window) {
			new IntersectionObserver(function (en) {
				var show = !en[0].isIntersecting && en[0].boundingClientRect.top < 0;
				satc.classList.toggle('is-visible', show);
				satc.setAttribute('aria-hidden', show ? 'false' : 'true');
				$('.vx-satc__btn', satc).tabIndex = show ? 0 : -1;
			}).observe(form);
		}

		// Recently viewed
		var rv = VX.store.get('recent', []).filter(function (id) { return id !== p.id; });
		rv.unshift(p.id);
		VX.store.set('recent', rv.slice(0, 8));
		VX.syncWishButtons(root);
	}

	/* ==================================================================
	 * CART
	 * ================================================================ */
	function cartPage() {
		var root = $('#cart-root');
		function render() {
			var items = VX.cart.items();
			if (!items.length) {
				root.innerHTML = '<div class="vx-empty">' + icon('bag', 44) + '<h2>Your cart is empty</h2><p>Looks like you haven’t added anything yet.</p><a class="vx-btn vx-btn--primary" href="shop.html">Start shopping</a></div>' +
					'<section class="vx-section"><h2 class="vx-section__title" style="margin-bottom:24px">Popular right now</h2>' + VX.cards(VX.query('best', 4)) + '</section>';
				VX.syncWishButtons(root);
				return;
			}
			var t = VX.cart.totals('standard');
			var left = D.store.freeShippingOver - t.subtotal;
			var inCart = items.map(function (i) { return i.id; });
			var cross = D.products.filter(function (p) { return p.category === 'accessories' && inCart.indexOf(p.id) === -1 && p.stock; }).slice(0, 4);
			root.innerHTML = '<div class="vx-cart-layout"><div class="vx-cart-main">' +
				'<div class="vx-ship-meter vx-ship-meter--card"><p>' + (left > 0 ? icon('truck', 18) + ' Add <b>' + money(left) + '</b> more to get <b>free express delivery</b>' : icon('truck', 18) + ' <b>Congratulations — your order ships free!</b>') + '</p><div class="vx-ship-meter__bar"><span style="width:' + Math.min(100, t.subtotal / D.store.freeShippingOver * 100) + '%"></span></div></div>' +
				'<table class="shop_table shop_table_responsive cart woocommerce-cart-form__contents"><thead><tr><th class="product-thumbnail"><span class="screen-reader-text">Image</span></th><th class="product-name">Product</th><th class="product-price">Price</th><th class="product-quantity">Quantity</th><th class="product-subtotal">Subtotal</th><th class="product-remove"><span class="screen-reader-text">Remove</span></th></tr></thead><tbody>' +
				items.map(function (i) {
					var p = VX.product(i.id);
					return '<tr class="cart_item" data-key="' + esc(i.key) + '"><td class="product-thumbnail"><a class="vx-art-thumb vx-cart-thumb" href="product.html?id=' + p.id + '">' + VX.art(p, i.color) + '</a></td>' +
						'<td class="product-name"><a href="product.html?id=' + p.id + '">' + esc(p.name) + '</a><dl class="variation">' + (i.color ? '<dt>Colour:</dt> <dd>' + esc(i.color) + '</dd> ' : '') + (i.opt ? '<dt>' + esc(p.options.label) + ':</dt> <dd>' + esc(i.opt) + '</dd>' : '') + '</dl>' + (p.stock <= 5 ? '<p class="vx-low">Only ' + p.stock + ' left</p>' : '') + '</td>' +
						'<td class="product-price">' + VX.priceHTML(p, i.opt) + '</td>' +
						'<td class="product-quantity"><div class="quantity vx-qty"><button type="button" class="vx-qty-btn" data-cart-qty="-1" aria-label="Decrease quantity">' + icon('minus', 16) + '</button><input class="qty" type="number" value="' + i.qty + '" min="1" max="' + p.stock + '" aria-label="Quantity" data-cart-input><button type="button" class="vx-qty-btn" data-cart-qty="1" aria-label="Increase quantity">' + icon('plus', 16) + '</button></div></td>' +
						'<td class="product-subtotal">' + money(VX.cart.line(i)) + '</td>' +
						'<td class="product-remove"><button type="button" class="vx-mini__remove" data-cart-remove aria-label="Remove ' + esc(p.name) + '">' + icon('trash', 18) + '</button></td></tr>';
				}).join('') + '</tbody></table>' +
				'<div class="vx-cart-actions"><a class="vx-link-arrow" href="shop.html">' + icon('chevron-left', 16) + ' Continue shopping</a></div></div>' +
				'<aside class="vx-cart-side"><div class="cart_totals"><h2>Order summary</h2>' + couponBox() + totalsTable(t, true) +
				'<div class="wc-proceed-to-checkout"><a href="checkout.html" class="checkout-button button alt">' + icon('lock', 18) + ' Proceed to checkout</a></div>' +
				'<ul class="vx-payments vx-payments--light" aria-label="Accepted payment methods"><li>VISA</li><li>Mastercard</li><li>AMEX</li><li>PayPal</li><li>Apple Pay</li></ul></div></aside></div>' +
				(cross.length ? '<section class="cross-sells vx-section"><h2>Complete your setup</h2>' + VX.cards(cross) + '</section>' : '');
			VX.syncWishButtons(root);
		}
		render();
		VX.on('vx:cart', render);
		bindCoupon(root);
	}
	function couponBox() {
		var code = VX.cart.coupon();
		return '<form class="vx-coupon" data-coupon><label for="coupon-code" class="screen-reader-text">Coupon code</label>' +
			(code ? '<p class="vx-coupon__applied">' + icon('tag', 16) + ' <b>' + esc(code) + '</b> applied <button type="button" class="vx-link-btn" data-coupon-remove>Remove</button></p>'
				: '<div class="vx-coupon__row"><input class="input-text" id="coupon-code" name="code" placeholder="Coupon code" autocomplete="off"><button type="submit" class="button">Apply</button></div><p class="vx-coupon__hint">Try <b>VOLT10</b> for 10% off</p>') +
			'<p class="vx-coupon__msg" role="status"></p></form>';
	}
	function bindCoupon(root) {
		root.addEventListener('submit', function (e) {
			if (!e.target.matches('[data-coupon]')) { return; }
			e.preventDefault();
			var res = VX.cart.applyCoupon(e.target.code.value);
			if (!res.ok) {
				var m = $('.vx-coupon__msg', e.target);
				m.textContent = res.msg;
				m.className = 'vx-coupon__msg is-error';
			} else {
				VX.toast('<span class="vx-toast__icon">' + icon('check', 16) + '</span><span>' + esc(res.msg) + '</span>');
			}
		});
		root.addEventListener('click', function (e) { if (e.target.closest('[data-coupon-remove]')) { VX.cart.removeCoupon(); } });
	}
	function totalsTable(t, estimate) {
		return '<table class="shop_table"><tbody><tr><th>Subtotal</th><td>' + money(t.subtotal) + '</td></tr>' +
			(t.discount ? '<tr class="vx-discount"><th>Discount (' + esc(t.coupon) + ')</th><td>−' + money(t.discount) + '</td></tr>' : '') +
			'<tr><th>' + (estimate ? 'Shipping (est.)' : esc(t.method.label)) + '</th><td>' + (t.shipping ? money(t.shipping) : '<b class="vx-free">Free</b>') + '</td></tr>' +
			'<tr class="order-total"><th>Total</th><td><strong class="amount">' + money(t.total) + '</strong><small class="vx-muted">Taxes included where applicable</small></td></tr></tbody></table>';
	}

	/* ==================================================================
	 * CHECKOUT
	 * ================================================================ */
	function checkout() {
		var root = $('#checkout-root');
		var orderNo = VX.param('order');
		if (orderNo) { return confirmation(root, orderNo); }
		var items = VX.cart.items();
		if (!items.length) {
			root.innerHTML = '<div class="vx-empty">' + icon('bag', 44) + '<h2>Your cart is empty</h2><p>Add a few products before checking out.</p><a class="vx-btn vx-btn--primary" href="shop.html">Browse products</a></div>';
			return;
		}
		var user = VX.account.current();
		var saved = (user && VX.account.users()[user.email] && VX.account.users()[user.email].address) || VX.store.get('lastAddress', {}) || {};
		var state = { shipping: 'standard', payment: 'card' };
		var f = function (name, label, opts) {
			opts = opts || {};
			return '<p class="form-row ' + (opts.cls || 'form-row-wide') + '"><label for="co-' + name + '">' + label + (opts.optional ? ' <span class="vx-muted">(optional)</span>' : ' <abbr class="required" title="required">*</abbr>') + '</label>' +
				'<span class="woocommerce-input-wrapper"><input class="input-text" id="co-' + name + '" name="' + name + '" type="' + (opts.type || 'text') + '" value="' + esc(opts.value != null ? opts.value : (saved[name] || '')) + '"' + (opts.optional ? '' : ' required') + (opts.auto ? ' autocomplete="' + opts.auto + '"' : '') + (opts.attrs || '') + '></span></p>';
		};
		var countries = ['United States', 'United Kingdom', 'Canada', 'Australia', 'Ireland', 'Germany', 'France', 'Netherlands', 'Spain', 'Italy'];

		root.innerHTML = '<div class="vx-demo-note">' + icon('lock', 18) + '<span><b>Demo checkout.</b> No payment is taken and no card details leave your browser. See README to connect a real payment provider.</span></div>' +
			'<form class="checkout woocommerce-checkout" id="checkout-form" novalidate>' +
			'<div id="customer_details"><div class="col-1">' +
				'<h3>' + icon('mail', 20) + ' Contact</h3><div class="woocommerce-billing-fields__field-wrapper">' +
				f('email', 'Email address', { type: 'email', auto: 'email', value: saved.email || (user ? user.email : '') }) + f('phone', 'Phone', { type: 'tel', auto: 'tel', cls: 'form-row-wide' }) + '</div>' +
				(user ? '' : '<p class="vx-muted vx-small">Have an account? <a href="account.html">Sign in</a> for faster checkout.</p>') +
				'<h3>' + icon('pin', 20) + ' Delivery address</h3><div class="woocommerce-billing-fields__field-wrapper">' +
				f('first_name', 'First name', { cls: 'form-row-first', auto: 'given-name' }) + f('last_name', 'Last name', { cls: 'form-row-last', auto: 'family-name' }) +
				f('address', 'Street address', { auto: 'address-line1', attrs: ' placeholder="House number and street name"' }) + f('address2', 'Apartment, suite, etc.', { optional: true, auto: 'address-line2' }) +
				f('city', 'Town / City', { cls: 'form-row-first', auto: 'address-level2' }) + f('postcode', 'Postcode / ZIP', { cls: 'form-row-last', auto: 'postal-code' }) +
				'<p class="form-row form-row-wide"><label for="co-country">Country <abbr class="required" title="required">*</abbr></label><select id="co-country" name="country" required autocomplete="country-name">' + countries.map(function (c) { return '<option' + (c === (saved.country || 'United States') ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></p></div>' +
				'<h3>' + icon('truck', 20) + ' Delivery method</h3><ul class="vx-radio-cards" id="ship-methods"></ul>' +
				'<h3>' + icon('credit-card', 20) + ' Payment</h3><div id="payment"><ul class="payment_methods">' +
					pay('card', 'Credit / debit card', 'VISA · Mastercard · AMEX', '<div class="vx-card-fields"><p class="form-row form-row-wide"><label for="co-cardnum">Card number <abbr class="required">*</abbr></label><input class="input-text" id="co-cardnum" name="cardnum" inputmode="numeric" autocomplete="cc-number" placeholder="1234 5678 9012 3456" maxlength="23"></p>' +
						'<p class="form-row form-row-first"><label for="co-exp">Expiry (MM/YY) <abbr class="required">*</abbr></label><input class="input-text" id="co-exp" name="exp" inputmode="numeric" autocomplete="cc-exp" placeholder="MM/YY" maxlength="5"></p>' +
						'<p class="form-row form-row-last"><label for="co-cvc">CVC <abbr class="required">*</abbr></label><input class="input-text" id="co-cvc" name="cvc" inputmode="numeric" autocomplete="cc-csc" placeholder="123" maxlength="4"></p>' +
						'<p class="vx-muted vx-small">Demo: use test number <b>4242 4242 4242 4242</b>, any future date and any CVC.</p></div>') +
					pay('paypal', 'PayPal', 'You’ll be redirected to PayPal', '<p>After placing your order you would be redirected to PayPal to complete your purchase securely.</p>') +
					pay('cod', 'Cash on delivery', 'Pay when your order arrives', '<p>Pay with cash or card when your order is delivered.</p>') +
				'</ul></div>' +
				'<p class="form-row form-row-wide"><label for="co-notes">Order notes <span class="vx-muted">(optional)</span></label><textarea id="co-notes" name="notes" rows="3" placeholder="Notes about your order, e.g. special delivery instructions"></textarea></p>' +
			'</div></div>' +
			'<h3 id="order_review_heading">Your order</h3><div id="order_review"></div>' +
			'</form>';

		function pay(id, label, note, box) {
			return '<li class="wc_payment_method"><label class="vx-pay"><input type="radio" name="payment" value="' + id + '"' + (id === state.payment ? ' checked' : '') + '><span><b>' + label + '</b><small>' + note + '</small></span></label><div class="payment_box"' + (id === state.payment ? '' : ' hidden') + '>' + box + '</div></li>';
		}
		function renderShip() {
			var t = VX.cart.totals('standard');
			$('#ship-methods').innerHTML = D.store.shipping.map(function (s) {
				var price = VX.cart.totals(s.id).shipping;
				return '<li><label class="vx-radio-card' + (s.id === state.shipping ? ' is-active' : '') + '"><input type="radio" name="shipping" value="' + s.id + '"' + (s.id === state.shipping ? ' checked' : '') + '><span><b>' + s.label + '</b><small>' + s.note + '</small></span><strong>' + (price ? money(price) : 'Free') + '</strong></label></li>';
			}).join('');
			return t;
		}
		function renderReview() {
			var t = VX.cart.totals(state.shipping);
			$('#order_review').innerHTML = '<ul class="vx-review-items">' + VX.cart.items().map(function (i) {
				var p = VX.product(i.id);
				return '<li><span class="vx-review-items__img vx-art-thumb">' + VX.art(p, i.color) + '<b>' + i.qty + '</b></span><span class="vx-review-items__name">' + esc(p.name) + '<small>' + esc([i.color, i.opt].filter(Boolean).join(' · ')) + '</small></span><span class="vx-review-items__price">' + money(VX.cart.line(i)) + '</span></li>';
			}).join('') + '</ul>' + couponBox() + totalsTable(t) +
				'<p class="form-row vx-terms"><label class="woocommerce-form__label-for-checkbox"><input type="checkbox" name="terms" id="co-terms" required> I have read and agree to the terms & conditions <abbr class="required">*</abbr></label></p>' +
				'<p class="vx-form-error" id="checkout-error" role="alert" hidden></p>' +
				'<div class="place-order"><button type="submit" class="button alt" id="place_order">' + icon('lock', 18) + ' Place order · ' + money(t.total) + '</button></div>' +
				'<p class="woocommerce-privacy-policy-text">Your personal data will be used to process your order and support your experience throughout this website.</p>';
		}
		renderShip();
		renderReview();
		VX.on('vx:cart', function () { if (!VX.cart.items().length) { location.reload(); return; } renderShip(); renderReview(); });
		bindCoupon(root);

		root.addEventListener('change', function (e) {
			var t = e.target;
			if (t.name === 'shipping') { state.shipping = t.value; renderShip(); renderReview(); }
			if (t.name === 'payment') {
				state.payment = t.value;
				$$('.wc_payment_method', root).forEach(function (li) { var on = $('input', li).checked; $('.payment_box', li).hidden = !on; });
			}
		});
		root.addEventListener('input', function (e) {
			var t = e.target;
			if (t.name === 'cardnum') { t.value = t.value.replace(/\D/g, '').slice(0, 19).replace(/(.{4})/g, '$1 ').trim(); }
			if (t.name === 'exp') { var v = t.value.replace(/\D/g, '').slice(0, 4); t.value = v.length > 2 ? v.slice(0, 2) + '/' + v.slice(2) : v; }
			if (t.name === 'cvc') { t.value = t.value.replace(/\D/g, '').slice(0, 4); }
			if (t.closest('.form-row')) { t.closest('.form-row').classList.remove('woocommerce-invalid'); }
		});

		function luhn(num) {
			var s = 0, alt = false;
			for (var i = num.length - 1; i >= 0; i--) {
				var n = parseInt(num.charAt(i), 10);
				if (alt) { n *= 2; if (n > 9) { n -= 9; } }
				s += n; alt = !alt;
			}
			return s % 10 === 0;
		}
		root.addEventListener('submit', function (e) {
			if (e.target.id !== 'checkout-form') { return; }
			e.preventDefault();
			var form = e.target, errors = [];
			$$('.woocommerce-invalid', form).forEach(function (x) { x.classList.remove('woocommerce-invalid'); });
			var bad = function (name, msg) { var el = form.elements[name]; if (el && el.closest('.form-row')) { el.closest('.form-row').classList.add('woocommerce-invalid'); } errors.push(msg); };
			['email', 'phone', 'first_name', 'last_name', 'address', 'city', 'postcode'].forEach(function (n) {
				if (!form.elements[n].value.trim()) { bad(n, $('label[for="co-' + n + '"]').firstChild.textContent.trim() + ' is required.'); }
			});
			if (form.email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.value.trim())) { bad('email', 'Please enter a valid email address.'); }
			if (state.payment === 'card') {
				var num = form.cardnum.value.replace(/\s/g, '');
				if (num.length < 13 || !luhn(num)) { bad('cardnum', 'Please enter a valid card number.'); }
				var m = form.exp.value.match(/^(\d{2})\/(\d{2})$/);
				var expOk = m && Number(m[1]) >= 1 && Number(m[1]) <= 12 && new Date(2000 + Number(m[2]), Number(m[1]), 0) >= new Date(new Date().getFullYear(), new Date().getMonth(), 1);
				if (!expOk) { bad('exp', 'Please enter a valid expiry date.'); }
				if (!/^\d{3,4}$/.test(form.cvc.value)) { bad('cvc', 'Please enter the card security code.'); }
			}
			if (!form.terms.checked) { errors.push('Please accept the terms & conditions.'); }
			var errBox = $('#checkout-error');
			if (errors.length) {
				errBox.innerHTML = '<b>Please fix the following:</b><ul>' + errors.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
				errBox.hidden = false;
				var first = $('.woocommerce-invalid input, .woocommerce-invalid select', form);
				if (first) { first.focus(); } else { errBox.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
				return;
			}
			errBox.hidden = true;
			var btn = $('#place_order');
			btn.disabled = true;
			btn.innerHTML = '<span class="vx-btn-spinner"></span> Processing…';

			var t = VX.cart.totals(state.shipping);
			var address = {};
			['email', 'phone', 'first_name', 'last_name', 'address', 'address2', 'city', 'postcode', 'country'].forEach(function (n) { address[n] = form.elements[n].value.trim(); });
			var orders = VX.store.get('orders', []);
			var no = String(10000 + orders.length + 1 + Math.floor(Math.random() * 90));
			var order = {
				number: no, date: new Date().toISOString(), status: state.payment === 'cod' ? 'Processing' : 'Paid',
				email: address.email, address: address, payment: state.payment,
				card: state.payment === 'card' ? form.cardnum.value.replace(/\s/g, '').slice(-4) : null,
				items: VX.cart.items().map(function (i) { var p = VX.product(i.id); return { id: i.id, name: p.name, color: i.color, opt: i.opt, qty: i.qty, price: VX.unitPrice(p, i.opt) }; }),
				totals: { subtotal: t.subtotal, discount: t.discount, coupon: t.coupon, shipping: t.shipping, method: t.method.label, total: t.total },
				notes: form.notes.value.trim()
			};
			setTimeout(function () {
				orders.unshift(order);
				VX.store.set('orders', orders);
				VX.store.set('lastAddress', address);
				var u = VX.account.current();
				if (u) { var users = VX.account.users(); if (users[u.email]) { users[u.email].address = address; VX.store.set('users', users); } }
				VX.cart.clear();
				location.href = 'checkout.html?order=' + no;
			}, 900);
		});
	}
	function orderSummaryHTML(o) {
		return '<table class="shop_table order_details"><thead><tr><th>Product</th><th class="product-total">Total</th></tr></thead><tbody>' +
			o.items.map(function (i) { return '<tr><td>' + esc(i.name) + ' <b>× ' + i.qty + '</b><dl class="variation">' + esc([i.color, i.opt].filter(Boolean).join(' · ')) + '</dl></td><td class="product-total">' + money(i.price * i.qty) + '</td></tr>'; }).join('') +
			'</tbody><tfoot><tr><th>Subtotal</th><td class="product-total">' + money(o.totals.subtotal) + '</td></tr>' +
			(o.totals.discount ? '<tr><th>Discount (' + esc(o.totals.coupon) + ')</th><td class="product-total">−' + money(o.totals.discount) + '</td></tr>' : '') +
			'<tr><th>' + esc(o.totals.method) + '</th><td class="product-total">' + (o.totals.shipping ? money(o.totals.shipping) : 'Free') + '</td></tr>' +
			'<tr class="order-total"><th>Total</th><td class="product-total"><strong>' + money(o.totals.total) + '</strong></td></tr></tfoot></table>';
	}
	VX.orderSummaryHTML = orderSummaryHTML;
	function payLabel(o) { return o.payment === 'card' ? 'Card ending ' + o.card : o.payment === 'paypal' ? 'PayPal' : 'Cash on delivery'; }
	function confirmation(root, no) {
		var o = VX.store.get('orders', []).filter(function (x) { return x.number === no; })[0];
		$$('.vx-steps li').forEach(function (li, i) { li.className = i < 2 ? 'is-done' : 'is-current'; });
		var h = $('.vx-page-head__title');
		if (!o) {
			if (h) { h.textContent = 'Order not found'; }
			root.innerHTML = '<div class="vx-empty"><h2>We couldn’t find that order</h2><a class="vx-btn vx-btn--primary" href="account.html#orders">View your orders</a></div>';
			return;
		}
		if (h) { h.textContent = 'Order confirmed'; }
		setMeta('Order confirmed');
		root.innerHTML = '<div class="woocommerce-order"><div class="vx-thanks"><span class="vx-thanks__icon">' + icon('check', 34) + '</span><div><p class="woocommerce-thankyou-order-received">Thank you, ' + esc(o.address.first_name) + '! Your order is confirmed.</p><p class="vx-muted">A confirmation has been sent to <b>' + esc(o.email) + '</b>. We’ll let you know as soon as it ships.</p></div></div>' +
			'<ul class="woocommerce-order-overview"><li>Order number<strong>#' + esc(o.number) + '</strong></li><li>Date<strong>' + new Date(o.date).toLocaleDateString(D.store.locale, { year: 'numeric', month: 'long', day: 'numeric' }) + '</strong></li><li>Total<strong>' + money(o.totals.total) + '</strong></li><li>Payment<strong>' + esc(payLabel(o)) + '</strong></li></ul>' +
			'<h2>Order details</h2>' + orderSummaryHTML(o) +
			'<div class="vx-thanks__grid"><section class="woocommerce-customer-details"><h2>Delivery address</h2><address>' + esc(o.address.first_name + ' ' + o.address.last_name) + '<br>' + esc(o.address.address) + (o.address.address2 ? '<br>' + esc(o.address.address2) : '') + '<br>' + esc(o.address.city + ' ' + o.address.postcode) + '<br>' + esc(o.address.country) + '<br>' + esc(o.address.phone) + '</address></section>' +
			'<section class="vx-next"><h2>What happens next</h2><ol class="vx-timeline"><li class="is-done"><b>Order placed</b><span>We’ve received your order.</span></li><li><b>Packed & shipped</b><span>Usually within 24 hours.</span></li><li><b>Delivered</b><span>' + esc(o.totals.method) + '.</span></li></ol></section></div>' +
			'<p class="vx-thanks__ctas"><a class="vx-btn vx-btn--primary" href="shop.html">Continue shopping</a> <a class="vx-btn vx-btn--ghost" href="account.html#orders">View my orders</a></p></div>';
	}

	/* ==================================================================
	 * ACCOUNT (demo accounts stored in this browser only)
	 * ================================================================ */
	function hash(str) {
		var h = 2166136261;
		for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
		return (h >>> 0).toString(16);
	}
	function account() {
		var root = $('#account-root');
		function render() {
			var user = VX.account.current();
			var head = $('.vx-page-head__title');
			if (!user) {
				if (head) { head.textContent = 'Sign in or create an account'; }
				root.innerHTML = '<div class="vx-demo-note">' + icon('lock', 18) + '<span><b>Demo accounts.</b> Accounts and orders are saved only in this browser. Connect a backend (see README) for real customer accounts.</span></div>' +
					'<div id="customer_login" class="vx-login"><div><h2>Sign in</h2><form id="login-form" novalidate>' +
					'<p class="form-row"><label for="li-email">Email address *</label><input class="input-text" type="email" id="li-email" name="email" autocomplete="email" required></p>' +
					'<p class="form-row"><label for="li-pass">Password *</label><input class="input-text" type="password" id="li-pass" name="password" autocomplete="current-password" required></p>' +
					'<p class="vx-form-error" role="alert" hidden></p><button type="submit" class="button vx-btn--block">Sign in</button></form></div>' +
					'<div><h2>Create account</h2><p class="vx-muted">Track orders, save addresses and check out faster.</p><form id="register-form" novalidate>' +
					'<p class="form-row"><label for="rg-name">Full name *</label><input class="input-text" id="rg-name" name="name" autocomplete="name" required></p>' +
					'<p class="form-row"><label for="rg-email">Email address *</label><input class="input-text" type="email" id="rg-email" name="email" autocomplete="email" required></p>' +
					'<p class="form-row"><label for="rg-pass">Password * <span class="vx-muted">(min. 8 characters)</span></label><input class="input-text" type="password" id="rg-pass" name="password" autocomplete="new-password" minlength="8" required></p>' +
					'<p class="vx-form-error" role="alert" hidden></p><button type="submit" class="button alt vx-btn--block">Create account</button></form></div></div>';
				return;
			}
			var section = (location.hash || '#dashboard').slice(1);
			if (head) { head.textContent = 'My account'; }
			var users = VX.account.users(), me = users[user.email] || { name: user.name, email: user.email };
			var orders = VX.store.get('orders', []).filter(function (o) { return o.email.toLowerCase() === user.email.toLowerCase(); });
			var nav = [['dashboard', 'Dashboard'], ['orders', 'Orders'], ['addresses', 'Addresses'], ['details', 'Account details']];
			var content = '';
			if (section.indexOf('order-') === 0) {
				var o = orders.filter(function (x) { return x.number === section.slice(6); })[0];
				content = o ? '<p><a class="vx-link-arrow" href="#orders">' + icon('chevron-left', 16) + ' All orders</a></p><h2>Order #' + esc(o.number) + '</h2><p class="vx-muted">Placed on ' + new Date(o.date).toLocaleDateString(D.store.locale, { year: 'numeric', month: 'long', day: 'numeric' }) + ' · <span class="vx-status">' + esc(o.status) + '</span> · ' + esc(payLabel(o)) + '</p>' + orderSummaryHTML(o)
					: '<p>Order not found.</p>';
				section = 'orders';
			} else if (section === 'orders') {
				content = '<h2>Orders</h2>' + (orders.length ? '<table class="shop_table woocommerce-orders-table"><thead><tr><th>Order</th><th>Date</th><th>Status</th><th>Total</th><th><span class="screen-reader-text">Actions</span></th></tr></thead><tbody>' +
					orders.map(function (o) {
						var n = o.items.reduce(function (s, i) { return s + i.qty; }, 0);
						return '<tr><td><a href="#order-' + o.number + '"><b>#' + o.number + '</b></a></td><td>' + new Date(o.date).toLocaleDateString(D.store.locale, { year: 'numeric', month: 'short', day: 'numeric' }) + '</td><td><span class="vx-status">' + esc(o.status) + '</span></td><td>' + money(o.totals.total) + ' <span class="vx-muted">for ' + n + ' item' + (n > 1 ? 's' : '') + '</span></td><td><a class="button" href="#order-' + o.number + '">View</a></td></tr>';
					}).join('') + '</tbody></table>' : '<div class="woocommerce-info">No orders yet. <a href="shop.html">Browse products</a></div>');
			} else if (section === 'addresses') {
				var a = me.address || VX.store.get('lastAddress', null);
				content = '<h2>Delivery address</h2><p class="vx-muted">Used to pre-fill checkout.</p><form id="address-form" class="vx-form-grid">' +
					[['first_name', 'First name'], ['last_name', 'Last name'], ['address', 'Street address'], ['address2', 'Apartment, suite (optional)'], ['city', 'Town / City'], ['postcode', 'Postcode / ZIP'], ['country', 'Country'], ['phone', 'Phone']].map(function (fl) {
						return '<p class="form-row"><label for="ad-' + fl[0] + '">' + fl[1] + '</label><input class="input-text" id="ad-' + fl[0] + '" name="' + fl[0] + '" value="' + esc(a && a[fl[0]] ? a[fl[0]] : '') + '"></p>';
					}).join('') + '<p class="form-row form-row-wide"><button type="submit" class="button">Save address</button></p></form>';
			} else if (section === 'details') {
				content = '<h2>Account details</h2><form id="details-form" class="vx-form-grid"><p class="form-row"><label for="dt-name">Full name</label><input class="input-text" id="dt-name" name="name" value="' + esc(me.name) + '" required></p>' +
					'<p class="form-row"><label for="dt-email">Email</label><input class="input-text" id="dt-email" value="' + esc(me.email) + '" disabled></p>' +
					'<p class="form-row"><label for="dt-pass">New password <span class="vx-muted">(leave blank to keep)</span></label><input class="input-text" type="password" id="dt-pass" name="password" minlength="8" autocomplete="new-password"></p>' +
					'<p class="form-row form-row-wide"><span class="vx-form-error" role="alert" hidden></span><button type="submit" class="button">Save changes</button></p></form>';
			} else {
				section = 'dashboard';
				var spent = orders.reduce(function (s, o) { return s + o.totals.total; }, 0);
				content = '<p>Hello <b>' + esc(me.name) + '</b> — from here you can view your orders, manage your delivery address and edit your account details.</p>' +
					'<ul class="vx-stat-cards"><li><span>' + icon('package', 22) + '</span><b>' + orders.length + '</b><small>Orders</small></li><li><span>' + icon('credit-card', 22) + '</span><b>' + money(spent) + '</b><small>Total spent</small></li><li><span>' + icon('heart', 22) + '</span><b>' + VX.wish.ids().length + '</b><small>Wishlist items</small></li></ul>' +
					(orders[0] ? '<h3>Latest order</h3><a class="vx-order-row" href="#order-' + orders[0].number + '"><b>#' + orders[0].number + '</b><span>' + new Date(orders[0].date).toLocaleDateString() + '</span><span class="vx-status">' + esc(orders[0].status) + '</span><strong>' + money(orders[0].totals.total) + '</strong>' + icon('chevron-right', 16) + '</a>' : '');
			}
			root.innerHTML = '<div class="vx-account"><nav class="woocommerce-MyAccount-navigation" aria-label="Account"><ul>' +
				nav.map(function (n) { return '<li class="woocommerce-MyAccount-navigation-link--' + n[0] + (n[0] === section ? ' is-active' : '') + '"><a href="#' + n[0] + '">' + n[1] + '</a></li>'; }).join('') +
				'<li class="woocommerce-MyAccount-navigation-link--wishlist"><a href="wishlist.html">Wishlist</a></li><li class="woocommerce-MyAccount-navigation-link--customer-logout"><a href="#" data-logout>Sign out</a></li></ul></nav>' +
				'<div class="woocommerce-MyAccount-content">' + content + '</div></div>';
		}
		render();
		window.addEventListener('hashchange', render);
		root.addEventListener('click', function (e) {
			if (e.target.closest('[data-logout]')) { e.preventDefault(); VX.store.set('session', null); location.hash = ''; render(); }
		});
		root.addEventListener('submit', function (e) {
			e.preventDefault();
			var f = e.target, err = $('.vx-form-error', f);
			var fail = function (msg) { if (err) { err.textContent = msg; err.hidden = false; } };
			var users = VX.account.users();
			if (f.id === 'login-form') {
				var em = f.email.value.trim().toLowerCase(), u = users[em];
				if (!u || u.hash !== hash(em + ':' + f.password.value)) { return fail('Incorrect email or password.'); }
				VX.store.set('session', { email: em, name: u.name });
				location.hash = '#dashboard'; render();
			}
			if (f.id === 'register-form') {
				var email = f.email.value.trim().toLowerCase();
				if (!f.name.value.trim()) { return fail('Please enter your name.'); }
				if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { return fail('Please enter a valid email address.'); }
				if (f.password.value.length < 8) { return fail('Password must be at least 8 characters.'); }
				if (users[email]) { return fail('An account with this email already exists. Please sign in.'); }
				users[email] = { name: f.name.value.trim(), email: email, hash: hash(email + ':' + f.password.value), created: new Date().toISOString() };
				VX.store.set('users', users);
				VX.store.set('session', { email: email, name: users[email].name });
				VX.toast('<span class="vx-toast__icon">' + icon('check', 16) + '</span><span>Welcome, ' + esc(users[email].name) + '! Your account is ready.</span>');
				location.hash = '#dashboard'; render();
			}
			var me = VX.account.current();
			if (f.id === 'address-form' && me) {
				var addr = {};
				Array.prototype.forEach.call(f.elements, function (el) { if (el.name) { addr[el.name] = el.value.trim(); } });
				addr.email = me.email;
				if (users[me.email]) { users[me.email].address = addr; VX.store.set('users', users); }
				VX.toast('<span class="vx-toast__icon">' + icon('check', 16) + '</span><span>Address saved.</span>');
			}
			if (f.id === 'details-form' && me) {
				if (f.password.value && f.password.value.length < 8) { return fail('Password must be at least 8 characters.'); }
				if (users[me.email]) {
					users[me.email].name = f.name.value.trim() || users[me.email].name;
					if (f.password.value) { users[me.email].hash = hash(me.email + ':' + f.password.value); }
					VX.store.set('users', users);
					VX.store.set('session', { email: me.email, name: users[me.email].name });
				}
				VX.toast('<span class="vx-toast__icon">' + icon('check', 16) + '</span><span>Account details saved.</span>');
				render();
			}
		});
	}

	/* ==================================================================
	 * WISHLIST
	 * ================================================================ */
	function wishlist() {
		var root = $('#wishlist-root');
		function render() {
			var ids = VX.wish.ids();
			if (!ids.length) {
				root.innerHTML = '<div class="vx-empty">' + icon('heart', 44) + '<h2>Your wishlist is empty</h2><p>Tap the heart on any product to save it here.</p><a class="vx-btn vx-btn--primary" href="shop.html">Start shopping</a></div>';
				return;
			}
			var inStock = ids.filter(function (id) { return VX.product(id).stock; });
			root.innerHTML = '<div class="vx-toolbar"><p class="vx-toolbar__count">' + ids.length + ' saved item' + (ids.length > 1 ? 's' : '') + '</p><div class="vx-toolbar__right">' +
				(inStock.length ? '<button type="button" class="vx-btn vx-btn--primary" data-add-all>' + icon('cart-plus', 18) + ' Add all to cart</button>' : '') + '</div></div>' +
				VX.cards(ids.map(VX.product), 'vx-grid-4');
			VX.syncWishButtons(root);
		}
		render();
		VX.on('vx:wish', render);
		root.addEventListener('click', function (e) {
			if (!e.target.closest('[data-add-all]')) { return; }
			VX.wish.ids().forEach(function (id) { if (VX.product(id).stock) { VX.cart.add(id, 1); } });
			VX.openPanel($('#vx-cart-drawer'), e.target);
		});
	}

	var routes = { home: home, shop: shop, product: product, cart: cartPage, checkout: checkout, account: account, wishlist: wishlist };
	if (routes[page]) { routes[page](); }
	VX.syncWishButtons();
	VX.reveal();
})();
