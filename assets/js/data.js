/**
 * Voltix store data.
 * Edit this file to manage your catalogue: every product card, filter, category,
 * search result and product page on the site is generated from it.
 *
 * Product fields:
 *  id         unique slug (used in product.html?id=...)
 *  art        illustration type (phone, laptop, headphones, earbuds, speaker, watch, band,
 *             tablet, charger, pad, cable, hub, case, controller, display) — or set `image`
 *             to a photo URL/path (e.g. "assets/img/x1.webp") to use real photography instead.
 *  price      regular price · sale: sale price (optional)
 *  stock      units in stock (0 = sold out)
 *  colors     [{ name, hex }]       options: { label, values: [{ name, add }] } (add = price difference)
 */
window.VX_DATA = {
	store: {
		name: 'Voltix',
		currency: 'USD',
		locale: 'en-US',
		freeShippingOver: 99,
		shipping: [
			{ id: 'standard', label: 'Standard delivery', note: '3–5 business days', price: 6.99 },
			{ id: 'express', label: 'Express delivery', note: 'Next business day', price: 14.99 }
		],
		coupons: {
			VOLT10: { type: 'percent', value: 10, label: '10% off your order' },
			WELCOME20: { type: 'fixed', value: 20, min: 150, label: '$20 off orders over $150' },
			FREESHIP: { type: 'shipping', value: 0, label: 'Free shipping' }
		},
		announcements: [
			{ icon: 'truck', text: 'Free express delivery on orders over $99' },
			{ icon: 'zap', text: 'Holiday Sale — up to 40% off audio & wearables' },
			{ icon: 'shield', text: '2-year warranty on every device' }
		],
		flashSaleEnds: '', // e.g. '2026-12-24T23:59:00'. Empty = end of the current week.
		social: { instagram: '#', facebook: '#', x: '#', youtube: '#', tiktok: '#' },
		phone: '+1 (555) 010-2030',
		email: 'hello@voltix.example'
	},

	categories: [
		{ id: 'smartphones', name: 'Smartphones', art: 'nexa-x1-pro' },
		{ id: 'laptops', name: 'Laptops', art: 'aurion-air-14' },
		{ id: 'audio', name: 'Audio', art: 'pulse-h900' },
		{ id: 'wearables', name: 'Wearables', art: 'kinetic-watch-3' },
		{ id: 'tablets', name: 'Tablets', art: 'lumen-tab-11' },
		{ id: 'accessories', name: 'Accessories', art: 'voltix-gan-65' },
		{ id: 'gaming', name: 'Gaming', art: 'gridline-pro' },
		{ id: 'smart-home', name: 'Smart Home', art: 'haven-display-8' }
	],

	products: [
		{
			id: 'nexa-x1-pro', name: 'Nexa X1 Pro', brand: 'Nexa', category: 'smartphones', art: 'phone',
			price: 1099, sale: 999, stock: 34, featured: true, sales: 1840, date: '2026-11-18',
			colors: [{ name: 'Midnight', hex: '#1d2330' }, { name: 'Titanium', hex: '#b9b3a8' }, { name: 'Blue', hex: '#3b5bdb' }],
			options: { label: 'Storage', values: [{ name: '256GB', add: 0 }, { name: '512GB', add: 200 }, { name: '1TB', add: 400 }] },
			short: 'Pro-grade triple camera, 6.7" 120Hz OLED and all-day battery in a featherweight titanium frame.',
			description: 'The Nexa X1 Pro pairs a 50MP triple-camera system with a brilliant 6.7-inch 120Hz OLED display that reaches 2,600 nits outdoors. A titanium frame keeps it light and strong, while the efficient 3nm octa-core chip and 5,000mAh battery comfortably last a full day — and 65W charging gets you to 50% in 15 minutes.',
			highlights: ['50MP triple camera with 5x optical zoom', '6.7" 120Hz OLED, 2,600 nits', '5,000mAh battery, 65W fast charging', 'Titanium frame, IP68'],
			specs: [['Display', '6.7" OLED, 120Hz, 2,600 nits peak'], ['Processor', 'Octa-core 3nm'], ['Camera', '50MP main · 48MP ultra-wide · 12MP 5x telephoto'], ['Front camera', '32MP autofocus'], ['Battery', '5,000 mAh · 65W wired · 25W wireless'], ['Connectivity', '5G, Wi-Fi 7, Bluetooth 5.4, NFC'], ['Water resistance', 'IP68'], ['Weight', '199 g']]
		},
		{
			id: 'nexa-a5', name: 'Nexa A5', brand: 'Nexa', category: 'smartphones', art: 'phone',
			price: 499, sale: 449, stock: 60, sales: 2210, date: '2026-08-02',
			colors: [{ name: 'Graphite', hex: '#41444b' }, { name: 'Mint', hex: '#9fd8c4' }, { name: 'Lilac', hex: '#b7a6e8' }],
			options: { label: 'Storage', values: [{ name: '128GB', add: 0 }, { name: '256GB', add: 60 }] },
			short: 'Everyday smartphone with a 6.4" AMOLED display, 50MP camera and two-day battery.',
			description: 'Nexa A5 gives you the essentials, beautifully done: a smooth 90Hz AMOLED display, a sharp 50MP dual camera and a battery that keeps going for two days.',
			highlights: ['6.4" 90Hz AMOLED', '50MP dual camera', 'Up to 2 days battery'],
			specs: [['Display', '6.4" AMOLED, 90Hz'], ['Camera', '50MP main · 8MP ultra-wide'], ['Battery', '5,000 mAh · 33W'], ['Connectivity', '5G, Wi-Fi 6, NFC'], ['Weight', '182 g']]
		},
		{
			id: 'aurion-air-14', name: 'Aurion Air 14', brand: 'Aurion', category: 'laptops', art: 'laptop',
			price: 1299, stock: 21, featured: true, sales: 930, date: '2026-11-10',
			colors: [{ name: 'Silver', hex: '#d9dbe0' }, { name: 'Space Grey', hex: '#5b5e66' }],
			options: { label: 'Storage', values: [{ name: '512GB', add: 0 }, { name: '1TB', add: 200 }] },
			short: 'Ultra-thin 14" laptop with an 18-hour battery and a vivid 2.8K OLED display.',
			description: 'At just 1.2 kg, Aurion Air 14 goes everywhere you do. The 2.8K OLED screen makes everything look stunning, the 12-core processor flies through work, and the battery lasts up to 18 hours on a charge.',
			highlights: ['14" 2.8K OLED, 90Hz', 'Up to 18 hours battery', '1.2 kg aluminium unibody'],
			specs: [['Display', '14" 2.8K OLED, 90Hz'], ['Processor', '12-core, up to 5.0GHz'], ['Memory', '16GB LPDDR5X'], ['Ports', '2× USB-C (Thunderbolt), USB-A, HDMI'], ['Battery', 'Up to 18 hours'], ['Weight', '1.2 kg']]
		},
		{
			id: 'aurion-pro-16', name: 'Aurion Pro 16', brand: 'Aurion', category: 'laptops', art: 'laptop',
			price: 2199, sale: 1999, stock: 4, sales: 410, date: '2026-09-21',
			colors: [{ name: 'Space Black', hex: '#2a2c31' }],
			options: { label: 'Storage', values: [{ name: '1TB', add: 0 }, { name: '2TB', add: 300 }] },
			short: 'Creator powerhouse with a 16" mini-LED display and dedicated 8GB graphics.',
			description: 'Edit 8K video, render 3D scenes and game at high frame rates. Aurion Pro 16 combines a 165Hz mini-LED display with dedicated graphics and 32GB of memory.',
			highlights: ['16" mini-LED, 165Hz', 'Dedicated 8GB graphics', '32GB memory'],
			specs: [['Display', '16" mini-LED, 165Hz, 1,000 nits'], ['Graphics', 'Dedicated 8GB'], ['Memory', '32GB'], ['Battery', 'Up to 12 hours'], ['Weight', '2.1 kg']]
		},
		{
			id: 'pulse-h900', name: 'Pulse H900 Wireless Headphones', brand: 'Pulse Audio', category: 'audio', art: 'headphones',
			price: 349, sale: 279, stock: 48, featured: true, sales: 3120, date: '2026-10-04',
			colors: [{ name: 'Black', hex: '#1b1c20' }, { name: 'Silver', hex: '#d4d6db' }, { name: 'Sand', hex: '#d8c8a8' }],
			short: 'Adaptive noise cancelling, 60-hour battery and plush memory-foam comfort.',
			description: 'Pulse H900 blocks out the world with adaptive hybrid noise cancelling and delivers rich, detailed sound from custom 40mm drivers. Six beamforming microphones keep calls crystal-clear, and multipoint lets you switch between laptop and phone instantly.',
			highlights: ['Adaptive hybrid ANC', 'Up to 60 hours battery', 'Multipoint Bluetooth 5.3'],
			specs: [['Driver', '40mm dynamic'], ['Noise cancelling', 'Adaptive hybrid ANC'], ['Battery', 'Up to 60 hours (ANC off)'], ['Charging', 'USB-C, 10 min = 5 hours'], ['Bluetooth', '5.3, multipoint'], ['Weight', '254 g']]
		},
		{
			id: 'pulse-buds-2', name: 'Pulse Buds 2', brand: 'Pulse Audio', category: 'audio', art: 'earbuds',
			price: 179, sale: 149, stock: 75, featured: true, sales: 4050, date: '2026-11-22',
			colors: [{ name: 'White', hex: '#f2f2f4' }, { name: 'Black', hex: '#1b1c20' }],
			short: 'True wireless earbuds with ANC, spatial audio and a wireless charging case.',
			description: 'Big sound, tiny package. Pulse Buds 2 feature active noise cancelling, spatial audio and a pocketable case that charges wirelessly.',
			highlights: ['Active noise cancelling', '38 hours with case', 'IPX5 sweat resistant'],
			specs: [['Noise cancelling', 'Active (ANC)'], ['Battery', '8h + 30h with case'], ['Charging', 'USB-C & Qi wireless'], ['Water resistance', 'IPX5']]
		},
		{
			id: 'pulse-go', name: 'Pulse Go Speaker', brand: 'Pulse Audio', category: 'audio', art: 'speaker',
			price: 129, stock: 30, sales: 860, date: '2026-07-14',
			colors: [{ name: 'Blue', hex: '#1f5bff' }, { name: 'Black', hex: '#1b1c20' }, { name: 'Orange', hex: '#ff7a2f' }],
			short: 'Portable waterproof speaker with 360° sound and 20-hour playtime.',
			description: 'Take the party anywhere. Pulse Go fills any room — or beach — with 360° sound, survives dunks in water and plays for up to 20 hours.',
			highlights: ['360° sound, 30W', '20-hour battery', 'IP67 waterproof'],
			specs: [['Output', '30W'], ['Battery', '20 hours'], ['Rating', 'IP67'], ['Weight', '680 g']]
		},
		{
			id: 'kinetic-watch-3', name: 'Kinetic Watch 3', brand: 'Kinetic', category: 'wearables', art: 'watch',
			price: 299, stock: 26, featured: true, sales: 1520, date: '2026-11-25',
			colors: [{ name: 'Midnight', hex: '#1d2330' }, { name: 'Silver', hex: '#d9d9de' }, { name: 'Orange', hex: '#ff7a2f' }],
			options: { label: 'Size', values: [{ name: '41mm', add: 0 }, { name: '45mm', add: 30 }] },
			short: 'Always-on AMOLED smartwatch with dual-band GPS and a 7-day battery.',
			description: 'Track workouts, sleep and heart health with Kinetic Watch 3. Dual-band GPS, a sapphire-glass display and up to seven days of battery make it the perfect everyday companion.',
			highlights: ['Always-on AMOLED', 'Dual-band GPS', 'Up to 7 days battery'],
			specs: [['Display', '1.43" AMOLED, always-on'], ['Sensors', 'Heart rate, SpO2, ECG-ready, skin temperature'], ['GPS', 'Dual-band'], ['Battery', 'Up to 7 days'], ['Water resistance', '5 ATM']]
		},
		{
			id: 'kinetic-fit-band', name: 'Kinetic Fit Band', brand: 'Kinetic', category: 'wearables', art: 'band',
			price: 79, sale: 59, stock: 90, sales: 2600, date: '2026-06-30',
			colors: [{ name: 'Black', hex: '#1b1c20' }, { name: 'Teal', hex: '#14a3a3' }, { name: 'Pink', hex: '#f2a7c3' }],
			short: 'Slim fitness tracker with heart-rate monitoring and a 14-day battery.',
			description: 'Everything you need to stay active, nothing you don’t. Kinetic Fit Band tracks steps, heart rate and sleep for two weeks on a single charge.',
			highlights: ['14-day battery', 'Heart rate & sleep tracking', '5 ATM water resistant'],
			specs: [['Display', '1.1" AMOLED'], ['Battery', '14 days'], ['Water resistance', '5 ATM']]
		},
		{
			id: 'lumen-tab-11', name: 'Lumen Tab 11', brand: 'Lumen', category: 'tablets', art: 'tablet',
			price: 599, sale: 529, stock: 18, featured: true, sales: 720, date: '2026-10-28',
			colors: [{ name: 'Grey', hex: '#8e9199' }, { name: 'Sky', hex: '#9db7ff' }],
			options: { label: 'Storage', values: [{ name: '128GB', add: 0 }, { name: '256GB', add: 100 }] },
			short: '11" 120Hz tablet with stylus support — made for notes, sketches and streaming.',
			description: 'Lumen Tab 11 is the tablet that does it all: take handwritten notes, sketch ideas, binge your favourite shows and video-call the family on a fluid 120Hz display.',
			highlights: ['11" 120Hz display', 'Stylus support', 'Up to 14 hours battery'],
			specs: [['Display', '11" LCD, 120Hz'], ['Battery', 'Up to 14 hours'], ['Stylus', 'Supported (sold separately)'], ['Weight', '480 g']]
		},
		{
			id: 'voltix-gan-65', name: 'Voltix 65W GaN Charger', brand: 'Voltix Essentials', category: 'accessories', art: 'charger',
			price: 49, sale: 39, stock: 140, sales: 5200, date: '2026-05-12',
			colors: [{ name: 'White', hex: '#f2f2f4' }, { name: 'Black', hex: '#2a2c31' }],
			short: 'Compact 3-port GaN charger that powers a laptop, phone and earbuds at once.',
			description: 'Replace a drawer full of bricks with one pocket-sized charger. Gallium-nitride technology delivers 65W across three ports while staying cool.',
			highlights: ['65W total output', '2× USB-C + 1× USB-A', 'Foldable plug'],
			specs: [['Output', '65W total'], ['Ports', '2× USB-C, 1× USB-A'], ['Technology', 'GaN III']]
		},
		{
			id: 'voltix-magcharge', name: 'Voltix MagCharge Pad', brand: 'Voltix Essentials', category: 'accessories', art: 'pad',
			price: 39, stock: 85, sales: 1900, date: '2026-11-05',
			colors: [{ name: 'White', hex: '#f2f2f4' }, { name: 'Black', hex: '#2a2c31' }],
			short: '15W magnetic wireless charger with a braided USB-C cable.',
			description: 'Snap, charge, go. MagCharge aligns perfectly every time and delivers up to 15W of wireless power.',
			highlights: ['15W magnetic charging', '1m braided cable'],
			specs: [['Output', '15W'], ['Cable', '1m braided USB-C']]
		},
		{
			id: 'voltix-cable-2m', name: 'Voltix Braided USB-C Cable (2m)', brand: 'Voltix Essentials', category: 'accessories', art: 'cable',
			price: 19, stock: 300, sales: 6100, date: '2026-04-20',
			colors: [{ name: 'Black', hex: '#2a2c31' }, { name: 'White', hex: '#f2f2f4' }, { name: 'Blue', hex: '#1f5bff' }],
			short: 'Ultra-durable 100W braided USB-C to USB-C cable, tested to 30,000 bends.',
			description: 'Charge your laptop at full speed and never worry about frayed cables again.',
			highlights: ['100W power delivery', '30,000-bend tested'],
			specs: [['Power', '100W'], ['Data', '480 Mbps'], ['Length', '2 m']]
		},
		{
			id: 'voltix-hub-6in1', name: 'Voltix 6-in-1 USB-C Hub', brand: 'Voltix Essentials', category: 'accessories', art: 'hub',
			price: 59, sale: 49, stock: 52, sales: 1300, date: '2026-09-02',
			colors: [{ name: 'Space Grey', hex: '#6b6e76' }, { name: 'Silver', hex: '#d4d6db' }],
			short: '4K HDMI, SD reader, USB-A and 100W pass-through in one slim aluminium hub.',
			description: 'Turn one USB-C port into a complete desk setup.',
			highlights: ['4K60 HDMI', '100W pass-through charging', 'SD & microSD'],
			specs: [['Ports', 'HDMI 4K60, 2× USB-A, SD, microSD, USB-C PD 100W'], ['Material', 'Aluminium']]
		},
		{
			id: 'voltix-armour-case', name: 'Voltix Armour Case for Nexa X1 Pro', brand: 'Voltix Essentials', category: 'accessories', art: 'case',
			price: 35, stock: 110, sales: 2400, date: '2026-11-19',
			colors: [{ name: 'Black', hex: '#1b1c20' }, { name: 'Blue', hex: '#3b5bdb' }, { name: 'Orange', hex: '#ff6b2c' }],
			short: 'Military-grade drop protection with a soft-touch magnetic back.',
			description: 'Protect your phone without the bulk: 3-metre drop tested, with built-in magnets for MagCharge accessories.',
			highlights: ['3 m drop tested', 'Built-in magnets'],
			specs: [['Protection', '3 m drop tested'], ['Magnetic', 'Yes'], ['Compatible', 'Nexa X1 Pro']]
		},
		{
			id: 'gridline-pro', name: 'Gridline Pro Controller', brand: 'Gridline', category: 'gaming', art: 'controller',
			price: 69, stock: 0, sales: 980, date: '2026-08-18',
			colors: [{ name: 'Black', hex: '#1f2026' }, { name: 'White', hex: '#eceef2' }, { name: 'Red', hex: '#e5484d' }],
			short: 'Wireless controller with drift-free hall-effect sticks and a 40-hour battery.',
			description: 'Precision you can feel. Hall-effect sticks never drift, and remappable back buttons give you the competitive edge.',
			highlights: ['Hall-effect sticks', '40-hour battery', 'Tri-mode connectivity'],
			specs: [['Connectivity', '2.4GHz, Bluetooth, USB-C'], ['Battery', '40 hours']]
		},
		{
			id: 'haven-display-8', name: 'Haven Smart Display 8', brand: 'Haven', category: 'smart-home', art: 'display',
			price: 149, sale: 119, stock: 24, sales: 640, date: '2026-10-15',
			colors: [{ name: 'Chalk', hex: '#e9e6df' }, { name: 'Charcoal', hex: '#3b3d42' }],
			short: '8" smart display with voice assistant, video calls and home controls.',
			description: 'Control your lights, see who’s at the door and video-call family — all from one beautiful display.',
			highlights: ['8" HD touchscreen', '13MP camera with privacy shutter'],
			specs: [['Display', '8" HD touchscreen'], ['Camera', '13MP with privacy shutter'], ['Audio', '2× 10W speakers']]
		}
	],

	/* Sample reviews — replace with your own customers' reviews. */
	reviews: [
		{ product: 'nexa-x1-pro', author: 'Daniel R.', rating: 5, date: '2026-11-24', verified: true, text: 'The camera is unreal, especially the zoom. Battery easily lasts me a full day of heavy use and it charges crazy fast.' },
		{ product: 'nexa-x1-pro', author: 'Priya S.', rating: 5, date: '2026-11-20', verified: true, text: 'Upgraded from a three-year-old phone and the difference is night and day. Delivery arrived the next morning.' },
		{ product: 'nexa-x1-pro', author: 'Marco L.', rating: 4, date: '2026-11-19', verified: true, text: 'Gorgeous screen and very light for its size. Wish it came with a charger in the box, but otherwise perfect.' },
		{ product: 'pulse-h900', author: 'Hannah K.', rating: 5, date: '2026-11-02', verified: true, text: 'Noise cancelling is the best I’ve tried — my commute is finally quiet. Comfortable for hours.' },
		{ product: 'pulse-h900', author: 'Tom W.', rating: 5, date: '2026-10-21', verified: true, text: 'Incredible sound for the price and the battery seems to last forever. Multipoint works flawlessly.' },
		{ product: 'pulse-h900', author: 'Aisha M.', rating: 4, date: '2026-10-12', verified: false, text: 'Great headphones. Slightly tight at first but they loosened up after a few days.' },
		{ product: 'pulse-buds-2', author: 'Leo P.', rating: 5, date: '2026-11-26', verified: true, text: 'Tiny, comfortable and they sound way bigger than they look. The wireless case is so convenient.' },
		{ product: 'pulse-buds-2', author: 'Grace T.', rating: 4, date: '2026-11-23', verified: true, text: 'Solid ANC and battery. Call quality is good indoors, a bit weaker in the wind.' },
		{ product: 'aurion-air-14', author: 'Sofia G.', rating: 5, date: '2026-11-15', verified: true, text: 'The OLED screen is stunning and I genuinely get a full workday on battery. Feels premium.' },
		{ product: 'aurion-air-14', author: 'James O.', rating: 5, date: '2026-11-12', verified: true, text: 'Light enough that I forget it’s in my bag. Fast, silent and the keyboard is lovely.' },
		{ product: 'kinetic-watch-3', author: 'Nina F.', rating: 5, date: '2026-11-27', verified: true, text: 'GPS locks on instantly and the sleep tracking is spot on. A week of battery is a game changer.' },
		{ product: 'kinetic-watch-3', author: 'Chris B.', rating: 4, date: '2026-11-26', verified: true, text: 'Beautiful display and comfortable band. App could have more workout types but it’s great overall.' },
		{ product: 'lumen-tab-11', author: 'Emma J.', rating: 5, date: '2026-11-08', verified: true, text: 'Perfect for note-taking at uni. The 120Hz screen makes writing feel natural.' },
		{ product: 'voltix-gan-65', author: 'Omar A.', rating: 5, date: '2026-09-30', verified: true, text: 'Charges my laptop and phone at the same time and it’s smaller than my old phone charger.' },
		{ product: 'voltix-hub-6in1', author: 'Rachel D.', rating: 4, date: '2026-10-05', verified: true, text: 'Does everything I need for my desk setup. Gets a little warm with 4K output but works perfectly.' },
		{ product: 'pulse-go', author: 'Ben C.', rating: 5, date: '2026-08-20', verified: true, text: 'Took it camping and to the beach — survived both and sounds amazing.' },
		{ product: 'kinetic-fit-band', author: 'Lucy H.', rating: 4, date: '2026-07-22', verified: true, text: 'Light, accurate and the battery really does last two weeks.' },
		{ product: 'haven-display-8', author: 'Mike E.', rating: 4, date: '2026-10-29', verified: true, text: 'Great kitchen companion for recipes and video calls. The privacy shutter is a nice touch.' }
	]
};
