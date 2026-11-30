/**
 * Voltix product illustrations — lightweight vector renders that recolour per variant.
 * VX_ART(type, hex, view, label) → SVG string. view: 0 = hero, 1 = detail zoom, 2 = mirrored, 3 = angled.
 * Replace with real photography by setting `image` on a product in data.js.
 */
(function () {
	'use strict';

	var uid = 0;

	function shade(hex, p) {
		var c = String(hex || '#888888').replace('#', '');
		if (c.length === 3) { c = c.split('').map(function (x) { return x + x; }).join(''); }
		var n = parseInt(c, 16);
		var r = n >> 16, g = (n >> 8) & 255, b = n & 255;
		var t = p < 0 ? 0 : 255, a = Math.abs(p);
		r = Math.round((t - r) * a + r);
		g = Math.round((t - g) * a + g);
		b = Math.round((t - b) * a + b);
		return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
	}
	function lum(hex) {
		var c = String(hex).replace('#', '');
		var n = parseInt(c, 16);
		return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
	}
	function lg(id, a, b, x2, y2) {
		return '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (x2 == null ? 1 : x2) + '" y2="' + (y2 == null ? 1 : y2) + '"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>';
	}
	function body(id, c) { return lg(id, shade(c, 0.28), shade(c, -0.22)); }
	var shadow = '<ellipse cx="200" cy="368" rx="120" ry="11" fill="#0a0c10" opacity=".13"/>';
	var wall = function (id) {
		return lg(id, '#5b86ff', '#0e1a45') +
			'<radialGradient id="' + id + 'g" cx=".75" cy=".2" r=".9"><stop offset="0" stop-color="#9db7ff" stop-opacity=".9"/><stop offset=".6" stop-color="#1f5bff" stop-opacity="0"/></radialGradient>';
	};
	var lens = function (id) {
		return '<radialGradient id="' + id + '" cx=".38" cy=".35" r=".7"><stop offset="0" stop-color="#6f86b8"/><stop offset=".45" stop-color="#151a2b"/><stop offset="1" stop-color="#04050a"/></radialGradient>';
	};

	var S = {
		phone: function (c, id) {
			var edge = shade(c, -0.35);
			return '<defs>' + body(id + 'b', c) + wall(id + 'w') + lens(id + 'l') + lg(id + 'f', '#3b404b', '#08090d') + '</defs>' + shadow +
				'<g transform="rotate(9 250 200)"><rect x="178" y="46" width="146" height="296" rx="30" fill="url(#' + id + 'f)"/>' +
				'<rect x="186" y="54" width="130" height="280" rx="23" fill="url(#' + id + 'w)"/><rect x="186" y="54" width="130" height="280" rx="23" fill="url(#' + id + 'wg)"/>' +
				'<path d="M186 230 C230 200 270 260 316 220 L316 311 Q316 334 293 334 L209 334 Q186 334 186 311 Z" fill="#fff" opacity=".12"/>' +
				'<rect x="232" y="64" width="38" height="11" rx="5.5" fill="#05060a"/></g>' +
				'<g transform="rotate(-7 150 200)"><rect x="76" y="50" width="150" height="300" rx="31" fill="url(#' + id + 'b)" stroke="' + edge + '" stroke-width="3"/>' +
				'<rect x="90" y="64" width="80" height="84" rx="22" fill="' + shade(c, -0.08) + '" stroke="' + shade(c, 0.35) + '" stroke-width="1.5"/>' +
				'<circle cx="112" cy="86" r="15" fill="url(#' + id + 'l)" stroke="#1a1d24" stroke-width="4"/>' +
				'<circle cx="148" cy="86" r="15" fill="url(#' + id + 'l)" stroke="#1a1d24" stroke-width="4"/>' +
				'<circle cx="112" cy="126" r="15" fill="url(#' + id + 'l)" stroke="#1a1d24" stroke-width="4"/>' +
				'<circle cx="149" cy="124" r="5" fill="#f6efd6"/><circle cx="149" cy="140" r="3" fill="#0b0d12" opacity=".6"/>' +
				'<circle cx="151" cy="230" r="11" fill="none" stroke="' + shade(c, lum(c) > 0.6 ? -0.18 : 0.2) + '" stroke-width="3"/>' +
				'<path d="M90 60 Q150 52 210 62 L120 340 Q90 340 86 310 Z" fill="#fff" opacity=".08"/></g>';
		},
		laptop: function (c, id) {
			return '<defs>' + body(id + 'b', c) + wall(id + 'w') + '</defs>' + shadow +
				'<rect x="62" y="58" width="276" height="190" rx="14" fill="' + shade(c, -0.5) + '"/>' +
				'<rect x="70" y="66" width="260" height="172" rx="7" fill="#07080c"/>' +
				'<rect x="76" y="72" width="248" height="160" rx="4" fill="url(#' + id + 'w)"/><rect x="76" y="72" width="248" height="160" rx="4" fill="url(#' + id + 'wg)"/>' +
				'<path d="M76 190 C140 140 220 220 324 160 L324 232 L76 232 Z" fill="#fff" opacity=".14"/>' +
				'<path d="M76 210 C150 180 240 240 324 196 L324 232 L76 232 Z" fill="#fff" opacity=".1"/>' +
				'<path d="M28 252 L372 252 L360 284 Q356 292 344 292 L56 292 Q44 292 40 284 Z" fill="url(#' + id + 'b)"/>' +
				'<rect x="28" y="248" width="344" height="8" rx="4" fill="' + shade(c, 0.35) + '"/>' +
				'<rect x="168" y="252" width="64" height="7" rx="3.5" fill="' + shade(c, -0.2) + '"/>';
		},
		headphones: function (c, id) {
			var pad = shade(c, lum(c) > 0.55 ? -0.25 : -0.45);
			return '<defs>' + body(id + 'b', c) + lg(id + 'm', '#e6e8ec', '#9aa0aa') + '</defs>' + shadow +
				'<path d="M92 232 C92 92 308 92 308 232" fill="none" stroke="url(#' + id + 'b)" stroke-width="26" stroke-linecap="round"/>' +
				'<path d="M110 220 C112 120 288 120 290 220" fill="none" stroke="' + pad + '" stroke-width="8" stroke-linecap="round" opacity=".7"/>' +
				'<rect x="86" y="168" width="14" height="52" rx="6" fill="url(#' + id + 'm)"/><rect x="300" y="168" width="14" height="52" rx="6" fill="url(#' + id + 'm)"/>' +
				'<rect x="56" y="196" width="86" height="140" rx="43" fill="url(#' + id + 'b)"/><rect x="118" y="206" width="34" height="120" rx="17" fill="' + pad + '"/>' +
				'<rect x="258" y="196" width="86" height="140" rx="43" fill="url(#' + id + 'b)"/><rect x="248" y="206" width="34" height="120" rx="17" fill="' + pad + '"/>' +
				'<ellipse cx="92" cy="240" rx="18" ry="40" fill="#fff" opacity=".1"/><ellipse cx="294" cy="240" rx="18" ry="40" fill="#fff" opacity=".1"/>' +
				'<circle cx="312" cy="300" r="4" fill="' + shade(c, -0.4) + '"/>';
		},
		earbuds: function (c, id) {
			var d = shade(c, -0.3);
			return '<defs>' + body(id + 'b', c) + '</defs>' + shadow +
				'<rect x="104" y="176" width="192" height="160" rx="62" fill="url(#' + id + 'b)"/>' +
				'<path d="M104 228 H296" stroke="' + shade(c, -0.15) + '" stroke-width="2.5"/>' +
				'<circle cx="200" cy="300" r="4.5" fill="#3ddc84"/><path d="M118 196 Q200 180 282 196" stroke="#fff" stroke-width="6" opacity=".25" fill="none" stroke-linecap="round"/>' +
				'<g transform="rotate(-18 140 110)"><rect x="126" y="112" width="26" height="74" rx="13" fill="url(#' + id + 'b)"/><ellipse cx="140" cy="104" rx="38" ry="33" fill="url(#' + id + 'b)"/><ellipse cx="170" cy="94" rx="13" ry="11" fill="' + d + '"/><circle cx="139" cy="182" r="3" fill="' + d + '"/></g>' +
				'<g transform="rotate(18 260 110)"><rect x="248" y="112" width="26" height="74" rx="13" fill="url(#' + id + 'b)"/><ellipse cx="260" cy="104" rx="38" ry="33" fill="url(#' + id + 'b)"/><ellipse cx="230" cy="94" rx="13" ry="11" fill="' + d + '"/><circle cx="261" cy="182" r="3" fill="' + d + '"/></g>';
		},
		speaker: function (c, id) {
			return '<defs>' + body(id + 'b', c) +
				'<pattern id="' + id + 'p" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="2.4" fill="' + shade(c, -0.45) + '"/></pattern></defs>' + shadow +
				'<rect x="112" y="64" width="176" height="290" rx="88" fill="url(#' + id + 'b)"/>' +
				'<rect x="126" y="96" width="148" height="228" rx="74" fill="url(#' + id + 'p)" opacity=".85"/>' +
				'<ellipse cx="200" cy="78" rx="60" ry="10" fill="' + shade(c, 0.35) + '" opacity=".6"/>' +
				'<circle cx="176" cy="78" r="4" fill="' + shade(c, -0.4) + '"/><circle cx="200" cy="76" r="4" fill="' + shade(c, -0.4) + '"/><circle cx="224" cy="78" r="4" fill="' + shade(c, -0.4) + '"/>' +
				'<rect x="186" y="330" width="28" height="6" rx="3" fill="' + shade(c, -0.4) + '"/>' +
				'<path d="M130 120 Q140 90 170 82" stroke="#fff" stroke-width="8" fill="none" opacity=".25" stroke-linecap="round"/>';
		},
		watch: function (c, id) {
			var band = shade(c, lum(c) > 0.6 ? -0.12 : -0.2);
			return '<defs>' + body(id + 'b', c) + lg(id + 'r', '#1f5bff', '#8fb0ff') + '</defs>' + shadow +
				'<rect x="152" y="26" width="96" height="120" rx="22" fill="' + band + '"/><rect x="152" y="254" width="96" height="112" rx="22" fill="' + band + '"/>' +
				'<g stroke="' + shade(band, -0.2) + '" stroke-width="2" opacity=".5"><path d="M164 46 H236M164 66 H236M164 86 H236M164 306 H236M164 326 H236"/></g>' +
				'<rect x="116" y="104" width="168" height="192" rx="48" fill="url(#' + id + 'b)"/>' +
				'<rect x="130" y="118" width="140" height="164" rx="36" fill="#05070c"/>' +
				'<circle cx="200" cy="200" r="54" fill="none" stroke="#1a2038" stroke-width="8"/>' +
				'<circle cx="200" cy="200" r="54" fill="none" stroke="url(#' + id + 'r)" stroke-width="8" stroke-linecap="round" stroke-dasharray="250 400" transform="rotate(-90 200 200)"/>' +
				'<text x="200" y="208" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-weight="600" font-size="30" fill="#fff">10:09</text>' +
				'<text x="200" y="232" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="11" fill="#8fb0ff">8,420 steps</text>' +
				'<rect x="282" y="164" width="14" height="36" rx="6" fill="' + shade(c, -0.15) + '"/><rect x="284" y="214" width="10" height="22" rx="4" fill="' + shade(c, -0.25) + '"/>';
		},
		band: function (c, id) {
			return '<defs>' + body(id + 'b', c) + '</defs>' + shadow +
				'<rect x="170" y="30" width="60" height="330" rx="30" fill="url(#' + id + 'b)"/>' +
				'<g fill="' + shade(c, -0.3) + '" opacity=".6"><circle cx="200" cy="280" r="4"/><circle cx="200" cy="300" r="4"/><circle cx="200" cy="320" r="4"/></g>' +
				'<rect x="156" y="118" width="88" height="160" rx="36" fill="#14161c"/>' +
				'<rect x="166" y="132" width="68" height="132" rx="26" fill="#060810"/>' +
				'<text x="200" y="196" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-weight="700" font-size="22" fill="#fff">72</text>' +
				'<text x="200" y="214" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="10" fill="#ff6b7a">♥ bpm</text>' +
				'<rect x="182" y="232" width="36" height="4" rx="2" fill="#1f5bff"/>';
		},
		tablet: function (c, id) {
			return '<defs>' + wall(id + 'w') + body(id + 'b', c) + '</defs>' + shadow +
				'<rect x="64" y="46" width="272" height="306" rx="28" fill="url(#' + id + 'b)"/>' +
				'<rect x="70" y="52" width="260" height="294" rx="23" fill="#0b0c10"/>' +
				'<rect x="82" y="64" width="236" height="270" rx="14" fill="url(#' + id + 'w)"/><rect x="82" y="64" width="236" height="270" rx="14" fill="url(#' + id + 'wg)"/>' +
				'<g fill="#fff" opacity=".2"><rect x="100" y="86" width="96" height="96" rx="16"/><rect x="206" y="86" width="96" height="44" rx="12"/><rect x="206" y="138" width="96" height="44" rx="12"/></g>' +
				'<g fill="#fff" opacity=".85"><rect x="100" y="290" width="26" height="26" rx="8"/><rect x="138" y="290" width="26" height="26" rx="8"/><rect x="176" y="290" width="26" height="26" rx="8"/><rect x="214" y="290" width="26" height="26" rx="8"/></g>' +
				'<text x="112" y="150" font-family="Inter, system-ui, sans-serif" font-weight="700" font-size="30" fill="#fff">24°</text>' +
				'<path d="M82 240 C150 200 230 270 318 226 L318 280 L82 280 Z" fill="#fff" opacity=".1"/>';
		},
		charger: function (c, id) {
			var port = lum(c) > 0.5 ? '#2a2d34' : '#0a0b0e';
			return '<defs>' + body(id + 'b', c) + lg(id + 'm', '#e4e6ea', '#8d939d') + '</defs>' + shadow +
				'<rect x="160" y="62" width="18" height="64" rx="4" fill="url(#' + id + 'm)"/><rect x="222" y="62" width="18" height="64" rx="4" fill="url(#' + id + 'm)"/>' +
				'<path d="M124 120 L276 120 L300 100 L148 100 Z" fill="' + shade(c, 0.4) + '"/>' +
				'<path d="M276 120 L300 100 L300 300 L276 330 Z" fill="' + shade(c, -0.25) + '"/>' +
				'<rect x="104" y="118" width="174" height="214" rx="28" fill="url(#' + id + 'b)"/>' +
				'<rect x="160" y="168" width="62" height="17" rx="8.5" fill="' + port + '"/><rect x="160" y="200" width="62" height="17" rx="8.5" fill="' + port + '"/><rect x="156" y="232" width="70" height="22" rx="3" fill="' + port + '"/>' +
				'<path d="M196 276 l-12 18 h10 l-4 16 14 -20 h-10 z" fill="#1f5bff"/>';
		},
		pad: function (c, id) {
			return '<defs>' + body(id + 'b', c) + '</defs>' + shadow +
				'<path d="M200 300 C200 352 290 340 340 372" fill="none" stroke="' + shade(c, -0.18) + '" stroke-width="13" stroke-linecap="round"/>' +
				'<ellipse cx="200" cy="200" rx="126" ry="120" fill="' + shade(c, -0.2) + '"/>' +
				'<ellipse cx="200" cy="192" rx="126" ry="120" fill="url(#' + id + 'b)"/>' +
				'<circle cx="200" cy="192" r="84" fill="none" stroke="' + shade(c, lum(c) > 0.5 ? -0.12 : 0.15) + '" stroke-width="4"/>' +
				'<circle cx="200" cy="192" r="10" fill="' + shade(c, lum(c) > 0.5 ? -0.12 : 0.15) + '"/>' +
				'<path d="M120 140 Q160 96 220 92" stroke="#fff" stroke-width="10" opacity=".3" fill="none" stroke-linecap="round"/>';
		},
		cable: function (c, id) {
			var hc = lum(c) > 0.5 ? '#d9dce2' : shade(c, 0.1);
			return '<defs>' + lg(id + 'm', '#eceef2', '#8a909a') + '</defs>' + shadow +
				'<g fill="none" stroke="' + c + '" stroke-width="15" stroke-linecap="round">' +
				'<ellipse cx="196" cy="214" rx="122" ry="82" transform="rotate(-10 196 214)"/>' +
				'<ellipse cx="200" cy="206" rx="104" ry="68" transform="rotate(8 200 206)"/>' +
				'<ellipse cx="204" cy="212" rx="86" ry="56" transform="rotate(-4 204 212)"/>' +
				'<path d="M300 150 C330 120 330 100 330 84"/><path d="M96 262 C70 300 80 330 104 344"/></g>' +
				'<g fill="none" stroke="#fff" stroke-width="3" opacity=".22"><ellipse cx="196" cy="208" rx="122" ry="82" transform="rotate(-10 196 208)"/></g>' +
				'<rect x="314" y="30" width="32" height="62" rx="10" fill="' + hc + '"/><rect x="320" y="12" width="20" height="24" rx="6" fill="url(#' + id + 'm)"/>' +
				'<rect x="98" y="332" width="62" height="30" rx="10" fill="' + hc + '" transform="rotate(-20 129 347)"/>';
		},
		hub: function (c, id) {
			return '<defs>' + body(id + 'b', c) + '</defs>' + shadow +
				'<path d="M60 205 C30 205 26 160 60 140 L100 120" fill="none" stroke="' + shade(c, -0.3) + '" stroke-width="12" stroke-linecap="round"/>' +
				'<rect x="70" y="168" width="290" height="84" rx="26" fill="' + shade(c, -0.25) + '"/>' +
				'<rect x="70" y="160" width="290" height="84" rx="26" fill="url(#' + id + 'b)"/>' +
				'<g fill="#0d0f14"><rect x="108" y="190" width="36" height="16" rx="3"/><rect x="160" y="190" width="30" height="13" rx="2"/><rect x="204" y="190" width="30" height="13" rx="2"/><rect x="250" y="194" width="34" height="6" rx="3"/><rect x="298" y="190" width="30" height="12" rx="6"/></g>' +
				'<path d="M86 168 H344" stroke="#fff" stroke-width="3" opacity=".3" stroke-linecap="round"/>';
		},
		'case': function (c, id) {
			return '<defs>' + body(id + 'b', c) + lens(id + 'l') + '</defs>' + shadow +
				'<g transform="rotate(-6 200 200)"><rect x="118" y="38" width="170" height="320" rx="36" fill="url(#' + id + 'b)"/>' +
				'<rect x="128" y="48" width="150" height="300" rx="30" fill="none" stroke="' + shade(c, 0.2) + '" stroke-width="2" opacity=".6"/>' +
				'<rect x="134" y="56" width="88" height="92" rx="24" fill="#0b0d12"/>' +
				'<circle cx="158" cy="80" r="14" fill="url(#' + id + 'l)"/><circle cx="196" cy="80" r="14" fill="url(#' + id + 'l)"/><circle cx="158" cy="122" r="14" fill="url(#' + id + 'l)"/>' +
				'<circle cx="203" cy="218" r="50" fill="none" stroke="' + shade(c, lum(c) > 0.5 ? -0.15 : 0.18) + '" stroke-width="4"/>' +
				'<rect x="286" y="120" width="6" height="40" rx="3" fill="' + shade(c, -0.3) + '"/></g>';
		},
		controller: function (c, id) {
			var d = shade(c, lum(c) > 0.5 ? -0.35 : -0.55);
			return '<defs>' + body(id + 'b', c) + '</defs>' + shadow +
				'<path d="M96 160 Q116 116 168 120 L232 120 Q284 116 304 160 L346 268 Q360 326 314 330 Q286 332 268 292 L250 262 L150 262 L132 292 Q114 332 86 330 Q40 326 54 268 Z" fill="url(#' + id + 'b)"/>' +
				'<circle cx="150" cy="190" r="26" fill="' + d + '"/><circle cx="150" cy="190" r="16" fill="' + shade(d, 0.15) + '"/>' +
				'<circle cx="240" cy="234" r="26" fill="' + d + '"/><circle cx="240" cy="234" r="16" fill="' + shade(d, 0.15) + '"/>' +
				'<path d="M150 222 v34 M133 239 h34" stroke="' + d + '" stroke-width="12" stroke-linecap="round" transform="translate(0 -2)"/>' +
				'<circle cx="272" cy="172" r="9" fill="#1f5bff"/><circle cx="292" cy="192" r="9" fill="#e5484d"/><circle cx="252" cy="192" r="9" fill="#3ddc84"/><circle cx="272" cy="212" r="9" fill="#ffb020"/>' +
				'<rect x="184" y="160" width="32" height="10" rx="5" fill="' + d + '"/><path d="M110 150 Q140 130 180 132" stroke="#fff" stroke-width="7" opacity=".22" fill="none" stroke-linecap="round"/>';
		},
		display: function (c, id) {
			return '<defs>' + wall(id + 'w') +
				'<pattern id="' + id + 'p" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="' + c + '"/><circle cx="4" cy="4" r="1.4" fill="' + shade(c, -0.15) + '"/></pattern></defs>' + shadow +
				'<path d="M96 244 L304 244 L330 340 Q332 352 318 352 L82 352 Q68 352 70 340 Z" fill="url(#' + id + 'p)"/>' +
				'<g transform="rotate(-4 200 160)"><rect x="60" y="60" width="280" height="196" rx="18" fill="#0d0e12"/>' +
				'<rect x="72" y="72" width="256" height="172" rx="8" fill="url(#' + id + 'w)"/><rect x="72" y="72" width="256" height="172" rx="8" fill="url(#' + id + 'wg)"/>' +
				'<text x="92" y="130" font-family="Inter, system-ui, sans-serif" font-weight="700" font-size="38" fill="#fff">9:41</text>' +
				'<text x="94" y="152" font-family="Inter, system-ui, sans-serif" font-size="12" fill="#cfdbff">Good morning · 18°</text>' +
				'<g fill="#fff" opacity=".22"><rect x="92" y="180" width="64" height="44" rx="10"/><rect x="166" y="180" width="64" height="44" rx="10"/><rect x="240" y="180" width="64" height="44" rx="10"/></g>' +
				'<circle cx="200" cy="66" r="3" fill="#333"/></g>';
		}
	};

	window.VX_ART = function (type, hex, view, label) {
		var fn = S[type] || S.phone;
		var id = 'vxa' + (++uid);
		var inner = fn(hex || '#5b5e66', id);
		var tf = '';
		if (view === 1) { tf = 'translate(-130 -110) scale(1.65)'; }
		else if (view === 2) { tf = 'translate(400 0) scale(-1 1)'; }
		else if (view === 3) { tf = 'rotate(-12 200 200) translate(0 6)'; }
		return '<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + String(label || '').replace(/"/g, '&quot;') + '">' +
			(tf ? '<g transform="' + tf + '">' + inner + '</g>' : inner) + '</svg>';
	};
})();
