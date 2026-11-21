// All site content lives here. Edit text, numbers and media in one place.
const m = (p) => `${import.meta.env.BASE_URL}media/${p}`

export const profile = {
  name: 'ARJUN K',
  roles: ['Creative Head', 'Designer', 'Editor', 'Mentor'],
  tagline: 'Making brands watchable.',
  location: 'Kerala, India',
  timezone: 'Asia/Kolkata',
  bio: 'Obsessed with the frame that makes you stay.',
  email: 'connectwithk2d@gmail.com',
  whatsapp: 'https://wa.me/919656965572',
  cv: `${import.meta.env.BASE_URL}ARJUN-K-CV-2026.pdf`,
  reviewsUrl: 'https://share.google/eNM0LbtLqxDT6Omkc',
  socials: [
    { label: 'Instagram', handle: '@ktwo.dzins', url: 'https://instagram.com/ktwo.dzins' },
    { label: 'YouTube', handle: 'K2 DESIGNS', url: 'https://www.youtube.com/results?search_query=K2+DESIGNS' },
    { label: 'LinkedIn', handle: 'arjunktwo', url: 'https://www.linkedin.com/in/arjunktwo' },
  ],
  hero: m('img/hero-wide.jpg'),
  heroCut: m('img/hero-cut.png'),
  about: m('img/about.jpg'),
  aboutMic: m('img/about-mic.jpg'),
  aboutMirror: m('img/about-mirror.jpg'),
  aboutWide: m('img/about-wide.jpg'),
}

export const stats = [
  { to: 500, suffix: '+', label: 'Projects delivered' },
  { to: 50, suffix: '+', label: 'Workshops taught' },
]

export const experience = [
  {
    years: 'Since 2026',
    role: 'Creative Head',
    company: 'Desgro Media',
    place: 'Calicut',
    text: 'Leading creative strategy across branding, content, video and digital campaigns. Directing and mentoring the creative team, owning production from concept to delivery, and building AI into the workflow.',
  },
  {
    years: 'Since 2026',
    role: 'AI Contentology Faculty',
    company: 'Demand School',
    place: 'Calicut',
    text: 'Designing and teaching hands-on training in AI-powered content creation. Built the curriculum and guide students to portfolio-ready projects.',
  },
  {
    years: '2025 to 2026',
    role: 'Creative Head',
    company: 'Edex Lifeschool',
    place: 'Cherpulassery',
    text: 'End-to-end creative direction across brand, campaigns and digital platforms during a growth stage. Built content strategies and a consistent brand identity across every touchpoint.',
  },
  {
    years: '2025 to 2026',
    role: 'Designer & AI Content Creator',
    company: 'Xpod Portable Spaces',
    place: 'Calicut',
    text: 'Creative direction for marketing campaigns and brand communication, including AI-generated commercials for the X5 Office Pod.',
  },
]

export const skills = [
  'Photoshop', 'Illustrator', 'InDesign', 'Figma', 'Premiere Pro', 'After Effects',
  'AI Video', 'Branding', 'Visual Identity', 'Motion Graphics', 'Typography', 'Packaging', 'Canva',
]

// Vertical 9:16 work. To add a video: compress it into public/media/video + poster, then add a line.
const v = (slug, title, kind, tags) => ({
  slug, title, kind, tags,
  src: m(`video/${slug}.mp4`),
  poster: m(`poster/${slug}.jpg`),
})
export const videos = [
  v('xpod-x5', 'X5 Office Pod', 'AI Commercial · Xpod', 'AI Generation · Edit · Sound'),
  v('desgro', 'Desgro Branding', 'Brand Ad', 'Edit · Motion · Grade'),
  v('delisha', 'Delisha', 'Ad Film', 'Edit · Motion · Sound'),
  v('aflu', 'Aflu', 'Ad Film', 'Edit · Motion · Sound'),
  v('demand-school', 'Content Creation', 'Ad · Demand School', 'Edit · Motion · Captions'),
  v('horror', 'Horror', 'Short Edit', 'Edit · Sound Design · Grade'),
  v('xpod-sequence', 'Portable Spaces', 'AI Commercial · Xpod', 'AI Generation · Edit · Sound'),
  v('erp', 'ERP', 'Product Ad', 'Edit · Motion Graphics'),
  v('demand-plugins', 'Plugins', 'Ad · Demand School', 'Edit · Motion'),
  v('r1', 'R1', 'Ad Film', 'Edit · Motion · Sound'),
  v('reel-03', 'Brand Reel', 'Reel', 'Edit · Captions · Sound'),
]

const d = (folder, file, w, h) => ({ cat: folder === 'ai' ? 'packaging' : folder, src: m(`design/${folder}/${file}`), w, h })
export const designCats = [
  { id: 'all', label: 'All' },
  { id: 'posters', label: 'Posters' },
  { id: 'packaging', label: 'Packaging & Product' },
  { id: 'thumbnails', label: 'Thumbnails' },
]
export const designs = [
  d('posters', '01-poster.webp', 4, 5),
  d('packaging', '01-100g.webp', 1, 1),
  d('posters', '02-poster.webp', 4, 5),
  d('ai', '01.webp', 3, 4),
  d('posters', '09-edspark.webp', 4, 5),
  d('thumbnails', '01.webp', 16, 9),
  d('posters', '03-poster.webp', 4, 5),
  d('packaging', '03-transparent.webp', 3, 4),
  d('posters', '07-ticketlive-1.webp', 4, 5),
  d('ai', '02.webp', 3, 4),
  d('posters', '05-eid.webp', 4, 5),
  d('packaging', '04-product.webp', 1, 1),
  d('posters', '06-webinar.webp', 4, 5),
  d('thumbnails', '02.webp', 16, 9),
  d('posters', '08-ticketlive-2.webp', 4, 5),
  d('packaging', '05-3d.webp', 3, 4),
  d('posters', '10-hiring.webp', 4, 5),
  d('ai', '03.webp', 3, 4),
  d('posters', '11-seminar.webp', 4, 5),
  d('packaging', '02-300g.webp', 1, 1),
  d('posters', '04-artboard.webp', 4, 5),
  d('thumbnails', '03.webp', 16, 9),
  d('posters', '12-sip-rain.webp', 4, 5),
  d('ai', '04.webp', 3, 4),
  d('posters', '13-fb-cover.webp', 41, 18),
]

export const creator = [
  { to: 27, suffix: 'K+', label: 'Instagram followers', handle: '@ktwo.dzins', url: 'https://instagram.com/ktwo.dzins' },
  { to: 20, suffix: 'K+', label: 'YouTube subscribers', handle: 'K2 DESIGNS', url: 'https://www.youtube.com/results?search_query=K2+DESIGNS' },
]

export const mentoring = {
  stats: [
    { to: 500, suffix: '+', label: 'Students mentored' },
    { to: 50, suffix: '+', label: 'Workshops & sessions' },
  ],
  photos: [
    { src: m('img/g-stage.jpg'), w: 3, h: 2 },
    { src: m('img/g-tron.jpg'), w: 1, h: 1 },
    { src: m('img/g-poster.jpg'), w: 3, h: 4 },
    { src: m('img/g-award.jpg'), w: 2, h: 3 },
    { src: m('img/g-panel.jpg'), w: 3, h: 2 },
  ],
}

export const services = [
  {
    title: 'Graphic Design',
    text: 'Print and digital design that people stop for.',
    items: ['Packaging', 'Posters', 'Brochures & print', 'Social media creatives', 'Brand identity', 'Thumbnails'],
  },
  {
    title: 'Video Editing & Motion',
    text: 'Ads, reels and brand films edited for the first three seconds and the last.',
    items: ['Ad films', 'Reels & shorts', 'Talking-head edits', 'Motion graphics', 'Captions', 'Sound design'],
  },
  {
    title: 'AI Content & Commercials',
    text: 'AI-generated ad films and visuals, from prompt to final grade.',
    items: ['AI commercials', 'AI product visuals', 'AI content workflows', 'Concept & storyboard'],
  },
  {
    title: 'Mentoring & Workshops',
    text: 'Practical design, AI and content training for colleges, institutes and teams.',
    items: ['Design workshops', 'AI for creatives', 'Content creation', 'Portfolio reviews'],
  },
]

export const clients = [
  { name: 'Xpod Portable Spaces', src: m('logos/xpod.png') },
  { name: 'Edex Lifeschool', src: m('logos/edex.png') },
  { name: 'Terrafine Gypsum Plaster', src: m('logos/terrafine.png') },
  { name: 'JBIS FinAcademy', src: m('logos/jbis.png') },
  { name: 'OhMyEats', src: m('logos/ohmyeats.png'), keep: true },
  { name: 'Panigo Academy', src: m('logos/panigo.png') },
  { name: 'Mac Decs', src: m('logos/macdecs.png') },
  { name: 'Client', src: m('logos/client-p.png') },
]

export const reviews = [
  {
    quote: 'We were looking for someone who could understand our brand style and deliver quality designs without delay. From our very first project, the experience has been excellent. The designs came on time, sometimes earlier than expected, and always with the exact touch we needed.',
    name: 'JBIS Group',
    role: 'Google review',
  },
  {
    quote: 'Great service, outstanding design, and excellent creativity throughout the entire process. Communication was smooth, and the final result exceeded expectations.',
    name: 'Asif',
    role: 'Director, Terrafine',
  },
  {
    quote: 'You did a great job, brother! We truly appreciate your service and are very happy with everything you’ve done. Keep it up!',
    name: 'Ambras K.T',
    role: 'Founder, Edex Lifeschool',
  },
  {
    quote: 'Big thanks for designing my chips packet! The work was simply amazing. He really nailed it with creativity and quality.',
    name: 'Akshay KP',
    role: 'Founder, Sipslet',
  },
  {
    quote: '100% professional. Currently I am giving all design works of my two companies to Arjun. Thank you very much, keep going.',
    name: 'Ameer Shahal',
    role: 'Founder, Orbators Ventures',
  },
  {
    quote: 'Collaborated with them for my clients. Great design, professional approach, on-time delivery. Highly recommended.',
    name: 'Harigovind',
    role: 'Freelance performance marketing',
  },
  {
    quote: 'We recently got our company visiting card designed here. The design was creative and matched our requirements well. Overall, a very good experience.',
    name: 'Mohammed Sanfeer K',
    role: 'Google review',
  },
]
