import { defineArrayMember, defineField, defineType } from 'sanity'
import { experienceCategories, messages } from '../lib/portfolio'

const languages = [{ name: 'id', title: 'Indonesia' }, { name: 'en', title: 'English' }]

function bilingualText() {
  return defineType({ name: 'bilingualText', title: 'Teks dua bahasa', type: 'object', fields: languages.map(({ name, title }) => defineField({
    name, title, type: 'string', validation: rule => rule.required(),
  })) })
}

function bilingualParagraph() {
  return defineType({ name: 'bilingualParagraph', title: 'Paragraf dua bahasa', type: 'object', fields: languages.map(({ name, title }) => defineField({
    name, title, type: 'text', rows: 4, validation: rule => rule.required(),
  })) })
}

const alt = defineField({ name: 'alt', title: 'Deskripsi gambar', type: 'bilingualText', description: 'Deskripsikan isi gambar untuk pengguna pembaca layar. Jika kosong, judul konten digunakan.' })
const order = defineField({ name: 'order', title: 'Urutan tampil', type: 'number', initialValue: 100, description: 'Angka yang lebih kecil muncul lebih dulu.', validation: rule => rule.integer().min(0) })
const hideOnSite = defineField({
  name: 'hideOnSite', title: 'Sembunyikan dari website', type: 'boolean', initialValue: false,
  description: 'Aktifkan lalu pilih Publish. Konten tetap tersimpan di Sanity. Nonaktifkan dan terbitkan lagi untuk menampilkannya kembali.',
})
const cvPdf = (name: 'cvId' | 'cvEn', title: string) => defineField({
  name, title, type: 'file',
  options: { accept: 'application/pdf,.pdf' },
  description: 'Unggah PDF yang boleh diunduh pengunjung, lalu pilih Publish. Jika hanya satu versi diunggah, file tersebut dipakai untuk kedua bahasa.',
  validation: rule => rule.custom(value =>
    !value?.asset || value.asset._ref.endsWith('-pdf') || 'Pilih file PDF.'),
})
const monthPattern = /^\d{4}-(0[1-9]|1[0-2])$/
const month = (name: string, title: string, required = false) => defineField({
  name, title, type: 'string', description: 'Gunakan format YYYY-MM, misalnya 2026-12.',
  validation: rule => {
    const formatted = rule.regex(monthPattern).error('Gunakan format YYYY-MM.')
    return required ? formatted.required() : formatted
  },
})

const profile = defineType({
  name: 'profile', title: 'Profil & foto', type: 'document',
  fields: [
    defineField({ name: 'name', title: 'Nama lengkap', type: 'string', validation: rule => rule.required() }),
    defineField({ name: 'role', title: 'Posisi utama', type: 'bilingualText', validation: rule => rule.required() }),
    defineField({ name: 'intro', title: 'Profil singkat', type: 'bilingualParagraph', validation: rule => rule.required() }),
    defineField({ name: 'photo', title: 'Foto profil', type: 'image', options: { hotspot: true }, fields: [alt] }),
    cvPdf('cvId', 'CV PDF — Bahasa Indonesia'),
    cvPdf('cvEn', 'CV PDF — English'),
    defineField({ name: 'location', title: 'Lokasi publik', type: 'string' }),
    defineField({ name: 'email', title: 'Email kerja sama', type: 'string', validation: rule => rule.email() }),
    defineField({ name: 'github', title: 'URL GitHub', type: 'url', validation: rule => rule.uri({ scheme: ['https'] }) }),
    defineField({ name: 'linkedin', title: 'URL LinkedIn', type: 'url', validation: rule => rule.uri({ scheme: ['https'] }) }),
    defineField({ name: 'behance', title: 'URL Behance', type: 'url', validation: rule => rule.uri({ scheme: ['https'] }) }),
    defineField({ name: 'whatsapp', title: 'URL WhatsApp Bisnis', type: 'url',
      description: 'Opsional. Tautan dan nomor ini akan terlihat oleh semua pengunjung.',
      validation: rule => rule.uri({ scheme: ['https'] }) }),
    defineField({ name: 'availability', title: 'Ketersediaan kerja', type: 'bilingualText' }),
    defineField({ name: 'showCover', title: 'Tampilkan cover pembuka', type: 'boolean', initialValue: true }),
    defineField({ name: 'coverTitle', title: 'Judul cover pembuka', type: 'bilingualText', description: 'Jika kosong, menggunakan nama profil.' }),
    defineField({ name: 'coverSubtitle', title: 'Subjudul cover pembuka', type: 'bilingualText', description: 'Jika kosong, menggunakan posisi utama.' }),
    defineField({ name: 'seoTitle', title: 'Judul SEO', type: 'bilingualText' }),
    defineField({ name: 'seoDescription', title: 'Deskripsi SEO', type: 'bilingualParagraph' }),
  ],
  preview: { select: { title: 'name', media: 'photo' } },
})

const project = defineType({
  name: 'project', title: 'Proyek', type: 'document', fields: [
    defineField({ name: 'name', title: 'Nama proyek', type: 'string', validation: rule => rule.required() }),
    hideOnSite,
    defineField({ name: 'slug', title: 'Alamat studi kasus', type: 'slug', options: { source: 'name', maxLength: 96 }, validation: rule => rule.required() }),
    defineField({ name: 'role', title: 'Peran dan pencapaian', type: 'bilingualText', validation: rule => rule.required() }),
    defineField({ name: 'summary', title: 'Ringkasan proyek', type: 'bilingualParagraph', validation: rule => rule.required() }),
    defineField({ name: 'contribution', title: 'Kontribusi untuk sisi belakang kartu', type: 'bilingualParagraph', validation: rule => rule.required() }),
    defineField({ name: 'challenge', title: 'Tantangan', type: 'bilingualParagraph' }),
    defineField({ name: 'outcome', title: 'Hasil', type: 'bilingualParagraph' }),
    defineField({ name: 'award', title: 'Prestasi atau penghargaan', type: 'bilingualText' }),
    defineField({
      name: 'hideAward', title: 'Sembunyikan dari bagian Prestasi', type: 'boolean', initialValue: false,
      description: 'Aktifkan lalu pilih Publish untuk menyembunyikan penghargaan ini di bagian Prestasi. Proyek dan studi kasus tetap tampil.',
    }),
    defineField({ name: 'awardYear', title: 'Tahun penghargaan', type: 'number', validation: rule => rule.integer().min(1900).max(2100) }),
    defineField({ name: 'source', title: 'Tautan kode sumber', type: 'url', validation: rule => rule.uri({ scheme: ['https'] }) }),
    defineField({ name: 'gallery', title: 'Galeri proyek', type: 'array', of: [defineArrayMember({ type: 'image', fields: [alt, hideOnSite] })] }),
    defineField({ name: 'caseStudy', title: 'Isi studi kasus', type: 'bilingualParagraph' }),
    defineField({ name: 'image', title: 'Gambar proyek', type: 'image', options: { hotspot: true }, fields: [alt] }),
    defineField({ name: 'stack', title: 'Teknologi', type: 'array', of: [defineArrayMember({ type: 'string' })] }),
    defineField({ name: 'link', title: 'Tautan demo atau dokumentasi', type: 'url', validation: rule => rule.uri({ scheme: ['http', 'https'] }) }),
    defineField({ name: 'linkLabel', title: 'Label tautan demo', type: 'bilingualText' }),
    order,
  ], preview: { select: { title: 'name', subtitle: 'role.id', media: 'image' } },
})

const experience = defineType({
  name: 'experience', title: 'Pengalaman', type: 'document', fields: [
    defineField({ name: 'organization', title: 'Organisasi atau acara', type: 'string', validation: rule => rule.required() }),
    hideOnSite,
    defineField({ name: 'role', title: 'Peran', type: 'bilingualText', validation: rule => rule.required() }),
    defineField({
      name: 'category', title: 'Kategori', type: 'string',
      options: { list: experienceCategories.map(({ id, value }) => ({ title: id, value })) },
      validation: rule => rule.required().custom(value =>
        !value || experienceCategories.some(category => category.value === value) || 'Pilih kategori yang tersedia.'),
    }),
    month('start', 'Bulan mulai', true),
    defineField({
      name: 'end', title: 'Bulan selesai', type: 'string', description: 'Kosongkan jika masih aktif. Format YYYY-MM.',
      validation: rule => rule.regex(monthPattern).error('Gunakan format YYYY-MM.').custom((value, { document }) => {
        if (value && typeof document?.start === 'string' && value < document.start) return 'Bulan selesai harus sama dengan atau setelah bulan mulai.'
        return true
      }),
    }),
    defineField({ name: 'description', title: 'Kontribusi', type: 'bilingualParagraph', validation: rule => rule.required() }),
  ], preview: { select: { title: 'organization', subtitle: 'role.id' } },
})

const skillGroup = defineType({
  name: 'skillGroup', title: 'Kelompok keahlian', type: 'document', fields: [
    defineField({ name: 'title', title: 'Nama kelompok', type: 'bilingualText', validation: rule => rule.required() }),
    hideOnSite,
    defineField({
      name: 'skills', title: 'Daftar keahlian', type: 'array', validation: rule => rule.required().min(1), of: [defineArrayMember({
        name: 'skill', title: 'Keahlian', type: 'object', fields: [
          defineField({ name: 'name', title: 'Nama keahlian', type: 'string', validation: rule => rule.required() }),
          hideOnSite,
          defineField({ name: 'description', title: 'Deskripsi singkat', type: 'bilingualText', validation: rule => rule.required() }),
        ], preview: { select: { title: 'name', subtitle: 'description.id' } },
      })],
    }),
    order,
  ], preview: { select: { title: 'title.id' } },
})

const credential = defineType({
  name: 'credential', title: 'Sertifikasi & pelatihan', type: 'document', fields: [
    defineField({ name: 'title', title: 'Nama sertifikat atau pelatihan', type: 'bilingualText', validation: rule => rule.required() }),
    hideOnSite,
    month('date', 'Bulan terbit', true),
    defineField({ name: 'image', title: 'Unggah gambar sertifikat', type: 'image', fields: [alt], description: 'Gunakan gambar yang boleh tampil di portofolio publik.' }),
    defineField({ name: 'evidence', title: 'Tautan verifikasi publik', type: 'url', validation: rule => rule.uri({ scheme: ['https'] }) }),
  ], preview: { select: { title: 'title.id', subtitle: 'date', media: 'image' } },
})

const testimonial = defineType({
  name: 'testimonial', title: 'Testimoni', type: 'document', fields: [
    defineField({
      name: 'submittedIn', title: 'Bahasa kiriman pengunjung', type: 'string', readOnly: true,
      hidden: ({ value }) => !value,
      options: { list: [{ title: 'Indonesia', value: 'id' }, { title: 'English', value: 'en' }] },
      description: 'Teks asli disalin ke kedua bahasa. Periksa isinya dan sesuaikan terjemahan sebelum memilih Publish. Untuk menolak kiriman baru, pilih Discard changes pada menu dokumen.',
    }),
    defineField({ name: 'author', title: 'Nama pemberi testimoni', type: 'string', validation: rule => rule.required() }),
    hideOnSite,
    defineField({ name: 'role', title: 'Konteks kerja sama', type: 'bilingualText', validation: rule => rule.required() }),
    defineField({ name: 'quote', title: 'Kutipan', type: 'bilingualParagraph', validation: rule => rule.required() }),
    order,
  ], preview: { select: { title: 'author', subtitle: 'role.id' } },
})

const siteCopy = defineType({
  name: 'siteCopy', title: 'Teks website', type: 'document',
  fields: (Object.keys(messages.id) as (keyof typeof messages.id)[]).map(key => defineField({
    name: key, title: messages.id[key], type: 'bilingualText',
    initialValue: { id: messages.id[key], en: messages.en[key] },
  })),
  preview: { prepare: () => ({ title: 'Teks website' }) },
})

export const types = [bilingualText(), bilingualParagraph(), profile, siteCopy, project, experience, skillGroup, credential, testimonial]
