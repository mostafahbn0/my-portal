import { MetadataRoute } from 'next';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://pcgwfnevqoowerjeyhgk.supabase.co';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBjZ3dmbmV2cW9vd2VyamV5aGdrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDEyMzg3NjgsImV4cCI6MjA1NjgxNDc2OH0.m9bQ21Qv9aI6L-f3gEsqFp2rU8P4eB3qVfT-YgM2UeU';
const supabase = createClient(supabaseUrl, supabaseKey);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://my-portal-nu-liart.vercel.app';

  // جلب كافة الأفلام والمسلسلات لتسليمها لجوجل
  const { data: media } = await supabase.from('media').select('id, updated_at, created_at');

  const mediaUrls: MetadataRoute.Sitemap = (media || []).map((item) => ({
    url: `${baseUrl}/media/${item.id}`,
    lastModified: new Date(item.updated_at || item.created_at || Date.now()),
    changeFrequency: 'daily',
    priority: 0.8,
  }));

  const watchUrls: MetadataRoute.Sitemap = (media || []).map((item) => ({
    url: `${baseUrl}/watch/${item.id}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'always',
      priority: 1.0,
    },
    ...mediaUrls,
    ...watchUrls,
  ];
}
