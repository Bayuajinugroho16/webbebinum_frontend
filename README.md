This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

Atur `NEXT_PUBLIC_API_URL` pada `.env.local` ke URL Laravel API, misalnya
`http://127.0.0.1:8000/api` untuk pengembangan lokal. Variabel ini juga
digunakan saat build; jangan gunakan URL localhost untuk deployment.

## Deploy ke Netlify

`netlify.toml` mengatur build Next.js beserta adapter Netlify. Hubungkan
repository frontend ini ke Netlify, lalu isi environment variable berikut di
pengaturan site sebelum deploy:

```text
NEXT_PUBLIC_API_URL=https://<domain-backend>/api
```

Laravel dan database MySQL harus di-host terpisah dari Netlify. Pastikan API
backend dapat diakses melalui HTTPS dari browser dan izinkan origin domain
frontend pada konfigurasi CORS backend. Setelah mengubah environment variable,
jalankan deploy ulang karena nilainya dimasukkan saat build.

Build production akan gagal dengan pesan yang jelas jika
`NEXT_PUBLIC_API_URL` belum diatur, daripada diam-diam mengarah ke localhost.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!
