import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { remark } from 'remark';
import html from 'remark-html';

const blogsDirectory = path.join(process.cwd(), 'content/blogs');

export type BlogPost = {
  slug: string;
  /** Full title from front matter. */
  title: string;
  /** The part of the title before a colon, if there is one. */
  headline: string;
  /** The part after the colon, if there is one. */
  subtitle?: string;
  date: string;
  summary?: string;
};

export type BlogPostWithContent = BlogPost & {
  contentHtml: string;
};

function getMarkdownFiles() {
  if (!fs.existsSync(blogsDirectory)) {
    return [];
  }

  return fs
    .readdirSync(blogsDirectory)
    .filter((fileName) => fileName.endsWith('.md'));
}

function splitTitle(title: string) {
  const index = title.indexOf(': ');
  if (index === -1) {
    return { headline: title };
  }
  const subtitle = title.slice(index + 2);
  return {
    headline: title.slice(0, index),
    subtitle: subtitle.charAt(0).toUpperCase() + subtitle.slice(1),
  };
}

function toPost(slug: string, data: Record<string, unknown>): BlogPost {
  const title = String(data.title ?? slug);
  return {
    slug,
    title,
    ...splitTitle(title),
    date: String(data.date ?? ''),
    summary: data.summary ? String(data.summary) : undefined,
  };
}

export function getAllPosts(): BlogPost[] {
  return getMarkdownFiles()
    .map((fileName) => {
      const slug = fileName.replace(/\.md$/, '');
      const fileContents = fs.readFileSync(path.join(blogsDirectory, fileName), 'utf8');
      return toPost(slug, matter(fileContents).data);
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

export async function getPostBySlug(slug: string): Promise<BlogPostWithContent | null> {
  const fullPath = path.join(blogsDirectory, `${slug}.md`);

  if (!fs.existsSync(fullPath)) {
    return null;
  }

  const fileContents = fs.readFileSync(fullPath, 'utf8');
  const { content, data } = matter(fileContents);
  // The page sets the title itself, so drop a leading "# Title" line.
  const body = content.replace(/^\s*#\s[^\n]*\n/, '');
  const processedContent = await remark().use(html).process(body);

  return {
    ...toPost(slug, data),
    contentHtml: processedContent.toString(),
  };
}

/** "2026-06-29" becomes "29 June 2026". */
export function formatDate(date: string, style: 'long' | 'month' = 'long') {
  const parsed = new Date(`${date}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return date;
  }
  return parsed.toLocaleDateString('en-GB', {
    day: style === 'long' ? 'numeric' : undefined,
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
