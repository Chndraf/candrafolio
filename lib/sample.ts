import type { Credential, Localized, Media, Portfolio, SkillGroup } from './portfolio'

function text(id: string, en: string): Localized {
  return { id, en }
}

function media(name: string, width: number, height: number, alt: Localized): Media {
  return { src: `/media/${name}.jpg`, width, height, alt }
}

function group(id: string, order: number, title: Localized, rows: [string, string, string][]): SkillGroup {
  return {
    _id: id, order, title,
    skills: rows.map(([name, idDescription, enDescription], index) => ({
      _key: `skill-${index + 1}`, name, description: text(idDescription, enDescription),
    })),
  }
}

const credentials: Credential[] = [
  ['samsung', '2026-12', 'Samsung Innovation Campus Batch 8'],
  ['aws', '2026-07', 'AWS Cloud Practitioner Essentials'],
  ['data-analyst', '2025-08', 'Mini Bootcamp Data Analyst'],
  ['revou', '2025-03', 'RevoU Fundamental Software Engineer'],
  ['udemy', '2024-12', 'HTML, CSS dan JavaScript · Udemy', 'HTML, CSS and JavaScript · Udemy'],
  ['uiux', '2024-09', 'Webinar UI/UX Design · D4 Manajemen Informatika', 'UI/UX Design Webinar · D4 Informatics Management'],
].map(([id, date, title, en]) => ({ _id: `credential-${id}`, date, title: text(title, en || title),
  evidence: id === 'udemy' ? 'https://www.udemy.com/certificate/UC-89a16266-a703-4327-980c-7be4a676a40a/' : undefined,
  image: id === 'udemy' ? media('udemy', 1600, 1190, text('Sertifikat Udemy Candra Febriyanto', 'Candra Febriyanto’s Udemy certificate')) : undefined,
}))

export const samplePortfolio: Portfolio = {
  profile: {
    _id: 'profile', name: 'Candra Febriyanto', role: text('Web Developer', 'Web Developer'),
    intro: text(
      'Saya Candra, web developer dan mahasiswa D4 Manajemen Informatika UNESA. Saya membangun antarmuka dengan React dan Next.js, menggunakan Blade dan Laravel di Precision Tasker, serta membuat prototipe interaktif di Figma.',
      'I’m Candra, a web developer and Informatics Management student at UNESA. I build interfaces with React and Next.js, use Blade and Laravel in Precision Tasker, and create interactive prototypes in Figma.',
    ),
    location: 'Jombang, Indonesia', email: 'febriyantocandra05@gmail.com', github: 'https://github.com/Chndraf', showCover: true,
    photo: media('portrait', 440, 550, text('Potret Candra Febriyanto', 'Portrait of Candra Febriyanto')),
  },
  projects: [
    {
      _id: 'project-magicflex', slug: 'magicflex', order: 10, name: 'MagicFlex',
      role: text('Lead Developer · Finalis LIDM 2026', 'Lead Developer · LIDM 2026 finalist'),
      summary: text('Gim edukasi untuk belajar CSS Flexbox lewat tantangan visual.', 'An educational game that teaches CSS Flexbox through visual challenges.'),
      contribution: text('Saya memimpin tim empat orang membangun 25 misi Flexbox dengan validasi CSS dan umpan balik visual.', 'I led a team of four in building 25 Flexbox missions with CSS validation and visual feedback.'),
      caseStudy: text('MagicFlex memberi pemain umpan balik visual ketika mereka menulis CSS untuk menyelesaikan misi. Saya mengintegrasikan Groq API untuk saran belajar. Progres disimpan melalui fungsi Vercel, Google Apps Script, dan Google Sheets.', 'MagicFlex gives learners visual feedback as they write CSS to complete missions. I integrated the Groq API for learning suggestions. Progress is stored using Vercel functions, Google Apps Script, and Google Sheets.'),
      award: text('Finalis LIDM', 'LIDM finalist'), awardYear: 2026,
      source: 'https://github.com/Chndraf/magicflex_2',
      challenge: text('Saat belajar Flexbox, sulit membayangkan bagaimana satu aturan CSS mengubah posisi elemen. Pemain perlu melihat efek kode yang baru mereka tulis.', 'When learning Flexbox, it can be hard to picture how a CSS rule moves an element. Players need to see what their code does.'),
      outcome: text('Pemain bisa mencoba solusi, melihat perubahan tata letak, lalu memperbaiki kode dengan bantuan petunjuk. Proyek ini menjadi finalis LIDM 2026.', 'Players can try a solution, see the layout change, and revise their code with hints. MagicFlex was a finalist at LIDM 2026.'),
      image: media('magicflex', 960, 540, text('Tangkapan layar gim MagicFlex', 'MagicFlex game screenshot')),
      link: 'https://magicflex.my.id/', linkLabel: text('Buka demo', 'Open demo'),
      stack: ['HTML', 'CSS', 'JavaScript', 'Tailwind CSS', 'Groq API', 'Google Apps Script'],
    },
    {
      _id: 'project-usaha-kita', slug: 'usaha-kita', order: 20, name: 'Usaha Kita',
      role: text('UI/UX Designer · Finalis GEMASTIK 2026', 'UI/UX Designer · GEMASTIK 2026 finalist'),
      summary: text('Prototipe kasir dan pencatatan keuangan untuk UMKM.', 'A point-of-sale and bookkeeping prototype for small businesses.'),
      contribution: text('Dalam tim lomba yang beranggotakan tiga orang, saya merancang dan membuat sendiri seluruh prototipe interaktif di Figma, dari pemetaan alur hingga simulasi transaksi tunai dan QRIS.', 'In our three-person competition team, I independently designed and built the entire interactive Figma prototype, from mapping user flows to simulating cash and QRIS payments.'),
      caseStudy: text('Prototipe menghubungkan transaksi, persediaan, pengeluaran, serta laporan laba rugi. Saya menggunakan logika kondisional di Figma untuk memperlihatkan respons antarmuka terhadap pilihan pengguna.', 'The prototype connects transactions, inventory, expenses, and profit and loss reports. I used conditional logic in Figma to show how the interface responds to user choices.'),
      award: text('Finalis GEMASTIK', 'GEMASTIK finalist'), awardYear: 2026,
      challenge: text('Pemilik usaha kecil perlu melayani pembeli sambil mencatat penjualan dan memantau stok. Bagaimana agar pencatatan tidak memperlambat transaksi?', 'Small business owners need to serve customers while recording sales and tracking stock. How can a checkout flow keep records without slowing down a sale?'),
      outcome: text('Dalam tiga iterasi pengujian, skor System Usability Scale (SUS) prototipe tim naik dari 86,5 menjadi 91,1 dari 100. Usaha Kita menjadi finalis GEMASTIK 2026.', 'Across three rounds of testing, the team’s prototype improved from 86.5 to 91.1 out of 100 on the System Usability Scale (SUS). Usaha Kita was a GEMASTIK 2026 finalist.'),
      image: media('usaha-kita', 420, 236, text('Cuplikan prototipe pembayaran Usaha Kita', 'Usaha Kita payment prototype preview')),
      link: 'https://www.figma.com/proto/vUIi5tuE1EvOYzCOeklB97/Usaha-Kita?node-id=816-11306',
      linkLabel: text('Buka prototipe Figma', 'Open Figma prototype'), stack: ['Figma', 'Variables', 'User flow'],
    },
    {
      _id: 'project-rekat', slug: 'rekat', order: 30, name: 'REKAT', role: text('UI/UX Designer', 'UI/UX Designer'),
      summary: text('Prototipe pendampingan siswa lintas peran, dari alur Figma sampai demo Flutter.', 'A multi-role student support prototype, from Figma flows to a Flutter demo.'),
      contribution: text('Saya merancang alur siswa, guru BK, orang tua, dan dinas, beserta komponen Figma yang dapat digunakan ulang.', 'I designed flows for students, counselors, parents, and education agencies, and built reusable Figma components.'),
      caseStudy: text('Prototipe menggunakan data sesi lokal dan menyimulasikan pengiriman SOS. Alur desain mencakup konsultasi, edukasi, komunitas, dan pelaporan.', 'The prototype uses local session data and simulates SOS dispatch. The design flows cover counseling, education, community, and reporting.'),
      challenge: text('Siswa, orang tua, guru BK, dan dinas membutuhkan informasi yang berbeda. Setiap peran perlu menemukan tindakan yang relevan tanpa menelusuri seluruh fitur.', 'Students, parents, counselors, and education agencies each need different information. Each role should be able to find its next action without browsing every feature.'),
      outcome: text('Empat alur pengguna dapat ditinjau melalui prototipe Figma dan demo Flutter. Fitur SOS masih berupa simulasi dan tidak mengirim permintaan darurat.', 'The Figma prototype and Flutter demo illustrate four user flows. SOS is a simulation and does not send a live emergency request.'),
      image: media('rekat', 202, 420, text('Tangkapan layar antarmuka siswa REKAT', 'REKAT student interface screenshot')),
      link: 'https://github.com/Chndraf/Rekat-mobile', linkLabel: text('Lihat dokumentasi', 'Read documentation'), stack: ['Figma', 'Flutter', 'Dart'],
    },
    {
      _id: 'project-candrafolio', slug: 'candrafolio', order: 40, name: 'Candrafolio',
      role: text('Web Developer · Proyek pribadi', 'Web Developer · Personal project'),
      summary: text('Portofolio dua bahasa dengan animasi interaktif dan konten yang bisa dikelola di Sanity.', 'A bilingual portfolio with interactive motion and content management in Sanity.'),
      contribution: text('Membangun antarmuka responsif dengan React dan Next.js, dari galeri proyek hingga linimasa pengalaman.', 'Built a responsive React and Next.js interface, from the project gallery to the career timeline.'),
      challenge: text('Pergantian bahasa memicu animasi pada ratusan huruf. Pengunjung juga bisa kehilangan posisi saat membaca pengalaman.', 'Switching languages animated hundreds of characters and could move readers away from their place on the timeline.'),
      caseStudy: text('Efek flip kini hanya diterapkan pada satu label pendek. Paragraf bergerak sebagai satu blok, sementara posisi gulir dan entri pengalaman yang terbuka dipertahankan.', 'Only one short label flips. Paragraphs animate as blocks, while the page preserves the scroll position and the expanded timeline entry.'),
      outcome: text('Pada pengujian di bagian keahlian, jumlah huruf yang bergerak bersamaan turun dari 869 menjadi 18. Pengunjung juga bisa menonaktifkan animasi melalui pengaturan perangkat.', 'In a skills section test, the number of simultaneous letter animations fell from 869 to 18. Visitors can also disable motion through their device preferences.'),
      stack: ['React', 'Next.js', 'TypeScript', 'GSAP', 'Sanity'],
      image: media('candrafolio', 1366, 701, text('Halaman profil Candrafolio', 'Candrafolio profile')),
      gallery: [media('timeline', 1366, 1160, text('Jejak pengalaman', 'Career timeline')), media('folder', 1366, 618, text('Folder sertifikat', 'Certificate folder'))],
      link: 'https://github.com/Chndraf/candrafolio', linkLabel: text('Lihat repositori', 'View repository'),
    },
  ],
  experiences: [
    { _id: 'experience-datanusa', category: 'internship', organization: 'CV Inovasi Datanusa', role: text('Web Development Intern', 'Web Development Intern'), start: '2026-06', end: '2026-12', description: text('Mengintegrasikan API untuk membuat soal otomatis dan merancang ulang antarmuka web di Figma.', 'Integrated an API for automated question generation and redesigned web interfaces in Figma.') },
    { _id: 'experience-ieee', category: 'organization', organization: 'IEEE Student Branch UNESA', role: text('Staf Media Kreatif', 'Creative Media Staff'), start: '2026-02', description: text('Mendesain materi publikasi dan berkolaborasi dalam perencanaan konten.', 'Designed publication assets and collaborated on content planning.') },
    { _id: 'experience-iscev', category: 'volunteer', organization: 'ISCEV 2026', role: text('Relawan Desain, Dokumentasi & Multimedia', 'Design, Documentation & Multimedia Volunteer'), start: '2025-12', end: '2026-01', description: text('Merancang identitas visual acara, mendokumentasikan kegiatan lewat foto dan video, serta menyunting konten highlight.', 'Created visual identity assets, documented the event in photos and video, and edited highlight content.') },
    { _id: 'experience-lkmm', category: 'volunteer', organization: 'LKMM-TD HIMAFORTIC 2025', role: text('Relawan Publikasi, Desain & Dokumentasi', 'Publications, Design & Documentation Volunteer'), start: '2025-10', end: '2025-11', description: text('Menyusun jadwal publikasi, mendesain feed, story, dan banner, serta berkoordinasi untuk dokumentasi acara.', 'Planned the publication schedule, designed social posts and banners, and coordinated event documentation.') },
    { _id: 'experience-edicy', category: 'volunteer', organization: 'EDICY 2025', role: text('Relawan Divisi Acara', 'Events Volunteer'), start: '2025-09', end: '2025-10', description: text('Meriset tema, menyusun rundown dan teknis acara, serta mengembangkan ide sesi interaktif untuk peserta.', 'Researched event themes, prepared the run of show, and proposed interactive activities for participants.') },
    { _id: 'experience-magazine', category: 'organization', organization: 'SMA Darul Ulum 2 Unggulan BPPT Jombang', role: text('Anggota Tim Majalah Sekolah', 'School Magazine Team Member'), start: '2023-09', end: '2023-12', description: text('Mendesain tata letak majalah dan mengelola ilustrasi, foto, serta ikon bersama tim.', 'Designed magazine layouts and organized illustrations, photos, and icons with the editorial team.') },
    { _id: 'experience-creative', category: 'organization', organization: 'Asrama Pondok Pesantren Darul Ulum', role: text('Koordinator Tim Kreatif', 'Creative Team Coordinator'), start: '2023-07', end: '2024-01', description: text('Mengoordinasikan pekerjaan kreatif, mengelola media sosial, dan membantu produksi poster serta banner.', 'Coordinated creative work, managed social media, and helped produce posters and banners.') },
  ],
  skillGroups: [
    group('skills-frontend', 10, text('Frontend', 'Frontend'), [
      ['HTML, CSS & Tailwind CSS', 'Tata letak dan styling responsif.', 'Responsive page layout and styling.'],
      ['JavaScript & TypeScript', 'Interaksi antarmuka dan kode bertipe.', 'Interface interactions and typed code.'],
      ['React & Next.js', 'Komponen yang dapat digunakan ulang dan halaman web.', 'Reusable components and web pages.'],
      ['Blade', 'Template antarmuka untuk dasbor, daftar tugas, dan formulir Precision Tasker.', 'Interface templates for the Precision Tasker dashboard, task list, and forms.'],
    ]),
    group('skills-design', 20, text('Desain & prototipe', 'Design & prototyping'), [
      ['Figma', 'Wireframe, user flow, dan prototipe interaktif.', 'Wireframes, user flows, and interactive prototypes.'],
      ['Design system', 'Komponen yang konsisten untuk antarmuka lintas peran.', 'Reusable components for interfaces with multiple roles.'],
      ['Flutter & Dart', 'Pembuatan prototipe aplikasi mobile.', 'Mobile app prototyping.'],
    ]),
    group('skills-backend', 30, text('Backend & data', 'Backend & data'), [
      ['Node.js & Express', 'Logika server dan REST API.', 'Server-side logic and REST APIs.'],
      ['SQL', 'Kueri dan pengelolaan data relasional.', 'Querying and organizing relational data.'],
      ['REST API', 'Menghubungkan layanan seperti Groq untuk MagicFlex.', 'Connecting services such as Groq for MagicFlex.'],
      ['PHP & Laravel', 'Logika pengelolaan tugas dan penyimpanan data dengan Eloquent di Precision Tasker.', 'Task management logic and data persistence with Eloquent in Precision Tasker.'],
    ]),
    group('skills-tools', 40, text('Perangkat kerja', 'Development tools'), [
      ['Git & GitHub', 'Kontrol versi dan kolaborasi kode.', 'Version control and code collaboration.'],
      ['Vercel', 'Deployment web dan fungsi serverless.', 'Web deployments and serverless functions.'],
      ['Google Apps Script', 'Otomasi alur kerja dengan Google Sheets.', 'Workflow automation with Google Sheets.'],
    ]),
  ],
  credentials,
  testimonials: [
    { _id: 'testimonial-ima', order: 10, author: 'Ima Umiatul C.', role: text('Rekan lomba desain UI/UX', 'UI/UX design competition teammate'), quote: text('Ide desainnya selalu segar dan dia paham betul cara membuat antarmuka yang rapi sekaligus nyaman digunakan pengguna.', 'Candra brings fresh design ideas and knows how to make interfaces that are clean and easy to use.') },
    { _id: 'testimonial-ahnaf', order: 20, author: 'Ahnaf Zenoaji', role: text('Rekan proyek aplikasi mobile', 'Mobile app project teammate'), quote: text('Logika kodingnya kuat dan dia sangat tanggap kalau ada error atau bug.', 'He has strong coding logic and responds quickly when an error or bug comes up.') },
    { _id: 'testimonial-rizky', order: 30, author: 'Rizky Putra Kusuma', role: text('Rekan proyek website', 'Web project teammate'), quote: text('Pemahamannya yang bagus soal alur front-end sampai database bikin pengembangan web jadi jauh lebih mudah.', 'His understanding of how the front end connects to the database makes web development much easier.') },
  ],
}
