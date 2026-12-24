import type { MetadataRoute } from 'next';
import { sections } from '@/components/Chrome';
import { getAllPosts } from '@/lib/blogs';
import { siteUrl } from '@/lib/url';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    '/',
    ...sections.map((section) => section.href),
    ...getAllPosts().map((post) => `/writing/${post.slug}`),
  ];
  return paths.map((path) => ({ url: new URL(path, siteUrl).toString() }));
}
