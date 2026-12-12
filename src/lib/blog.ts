import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

export interface BlogPostMeta {
  slug: string;
  title: string;
  description: string;
  date: string;
  readingTime: string;
  tags: string[];
}

export interface BlogPost extends BlogPostMeta {
  content: string;
}

const BLOG_DIR = path.join(process.cwd(), "src", "content", "blog");

export function getAllBlogPosts(): BlogPostMeta[] {
  if (!fs.existsSync(BLOG_DIR)) return [];
  const files = fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith(".mdx"));

  const posts = files.map((file) => {
    const slug = file.replace(/\.mdx$/, "");
    const raw = fs.readFileSync(path.join(BLOG_DIR, file), "utf8");
    const { data, content } = matter(raw);
    const words = content.trim().split(/\s+/).length;
    const mins = Math.max(1, Math.round(words / 210));

    return {
      slug,
      title: String(data.title || slug),
      description: String(data.description || ""),
      date: String(data.date || "2026-12-01"),
      readingTime: `${mins} min read`,
      tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    };
  });

  return posts.sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getBlogPostBySlug(slug: string): BlogPost | null {
  const filePath = path.join(BLOG_DIR, `${slug}.mdx`);
  if (!fs.existsSync(filePath)) return null;

  const raw = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(raw);
  const words = content.trim().split(/\s+/).length;
  const mins = Math.max(1, Math.round(words / 210));

  return {
    slug,
    title: String(data.title || slug),
    description: String(data.description || ""),
    date: String(data.date || "2026-12-01"),
    readingTime: `${mins} min read`,
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    content,
  };
}
