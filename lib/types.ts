export type ArticleStatus =
  | "draft"
  | "researching"
  | "writing"
  | "fact_check"
  | "review"
  | "scheduled"
  | "published"
  | "archived";

export type ContentBlock =
  | { type: "heading"; text: string; level?: 2 | 3 }
  | {
      type: "paragraph";
      text: string;
      /** Realce en los reportajes con layout "feature". */
      emphasis?: "statement" | "term" | "closing";
    }
  | { type: "image"; url: string; caption?: string }
  | { type: "video"; url: string; caption?: string }
  | { type: "quote"; text: string; attribution?: string }
  | { type: "bullets"; items: string[] }
  | {
      type: "sources";
      items: Array<{
        name: string;
        url: string;
      }>;
    };

export interface SourceRecord {
  id: string;
  name: string;
  domain: string;
  url: string;
  type: "rss" | "html" | "api";
  country?: string;
  language?: string;
  trustScore: number;
}

export interface RawStory {
  id: string;
  sourceId: string;
  sourceName: string;
  url: string;
  title: string;
  summary: string;
  text: string;
  image?: string;
  publishedAt?: string;
  discoveredAt: string;
}

export interface StoryCluster {
  id: string;
  fingerprint: string;
  title: string;
  storyIds: string[];
  sourceCount: number;
  confidence: number;
  createdAt: string;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  dek: string;
  seoTitle?: string;
  seoDescription?: string;
  category: string;
  author: string;
  authorImage?: string;
  heroImage?: string;
  heroCaption?: string;
  /** "feature": diseño de gran reportaje; la imagen principal va dentro del texto, no en la cabecera. */
  layout?: "feature";
  status: ArticleStatus;
  confidence: number;
  sourceCount: number;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  scheduledFor?: string;
  blocks: ContentBlock[];
  tags: string[];
}
