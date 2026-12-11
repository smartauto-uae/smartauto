'use server'

import { supabaseAdmin } from '@/lib/supabase'

export async function getDashboardData() {
  const seoRes = await supabaseAdmin.from('seo_pages').select('title, description, og_image')

  const seoPages = seoRes.data ?? []

  const complete   = seoPages.filter(p => p.title && p.description && p.og_image).length
  const noTitle    = seoPages.filter(p => !p.title).length
  const noDesc     = seoPages.filter(p => !p.description).length
  const noOgImage  = seoPages.filter(p => !p.og_image).length

  return {
    seo: {
      total:      seoPages.length,
      complete,
      incomplete: seoPages.length - complete,
      noTitle,
      noDesc,
      noOgImage,
    },
  }
}