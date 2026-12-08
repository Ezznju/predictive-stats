import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, Tag } from 'lucide-react';
import { ArticleCard } from '@/components/ArticleCard';
import { getPublishedArticles, getAuthors, getCategories } from '@/lib/db';
import { cachedByKey, slimArticles } from '@/lib/isolate-cache';

export const dynamic = 'force-dynamic';

interface Props {
  params: { tag: string };
}

function decodeTag(raw: string): string {
  try {
    return decodeURIComponent(raw).trim().toLowerCase();
  } catch {
    return raw.trim().toLowerCase();
  }
}

function displayTag(raw: string): string {
  const decoded = decodeTag(raw);
  return decoded
    .split(/[\s-]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

const getTagDirectory = cachedByKey(
  'tag-directory',
  10 * 60 * 1000,
  async () => {
    const [allArticles, authors, categories] = await Promise.all([
      getPublishedArticles(),
      getAuthors(),
      getCategories(),
    ]);
    return {
      articles: slimArticles(allArticles),
      authors,
      categories,
    };
  }
);

async function getArticlesForTag(rawTag: string) {
  const tag = decodeTag(rawTag);
  if (!tag) return { tag: '', articles: [], authors: [], categories: [] };
  const data = await getTagDirectory('all');
  const matching = data.articles.filter((a) =>
    (a.tags ?? []).some((t) => t.trim().toLowerCase() === tag)
  );
  return {
    tag,
    articles: matching,
    authors: data.authors,
    categories: data.categories,
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const display = displayTag(params.tag);
  const { tag, articles } = await getArticlesForTag(params.tag);

  if (!tag || articles.length === 0) {
    return {
      title: 'Tag Not Found',
      robots: { index: false, follow: false },
    };
  }

  return {
    title: `${display} Articles`,
    description: `All articles tagged "${display}" on Predictions Market Fans: analysis, guides, and data-driven commentary.`,
    alternates: { canonical: `https://predictionsmarketfans.com/tag/${encodeURIComponent(tag)}` },
    // Tag archives are thin duplicates of article listings: don't index,
    // but keep following links to the articles they point to.
    robots: { index: false, follow: true },
  };
}

export default async function TagPage({ params }: Props) {
  const display = displayTag(params.tag);
  const { tag, articles: tagArticles, authors, categories } = await getArticlesForTag(params.tag);

  // Return a clean HTTP 404 for nonexistent/empty tags (e.g. /tag/astra) instead of 5xx or soft-404
  if (!tag || tagArticles.length === 0) {
    notFound();
  }

  const authorMap = new Map(authors.map((a) => [a.id, a]));
  const categoryMap = new Map(categories.map((c) => [c.slug, c]));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs text-ink-muted mb-6">
        <Link href="/" className="hover:text-ink transition-colors">Home</Link>
        <ChevronRight className="w-3 h-3" />
        <Link href="/articles" className="hover:text-ink transition-colors">Articles</Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-ink-secondary">#{display}</span>
      </nav>

      {/* Header */}
      <div className="mb-10">
        <div className="flex items-center gap-3 mb-3">
          <Tag className="w-5 h-5 text-ink-secondary" />
          <h1 className="font-display font-bold text-4xl text-ink">#{display}</h1>
        </div>
        <p className="text-ink-secondary">
          {tagArticles.length} article{tagArticles.length !== 1 ? 's' : ''} tagged &ldquo;{display}&rdquo;
        </p>
      </div>

      {/* Articles */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tagArticles.map((article) => (
          <ArticleCard
            key={article.id}
            article={article}
            author={authorMap.get(article.authorId)}
            category={categoryMap.get(article.categorySlug)}
          />
        ))}
      </div>
    </div>
  );
}
