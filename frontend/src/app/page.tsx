// app/page.tsx — Redirection vers login
import { redirect } from 'next/navigation'
export default function Home() {
  redirect('/login')
}