import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(url, key)

// Upload 1 ảnh lên bucket 'images', trả về public URL
export async function uploadImage(file) {
  const ext = file.name.split('.').pop()
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
  const { error } = await supabase.storage.from('images').upload(name, file, {
    cacheControl: '3600', upsert: false,
  })
  if (error) throw error
  const { data } = supabase.storage.from('images').getPublicUrl(name)
  return data.publicUrl
}
