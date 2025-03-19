export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  date: string;
  content: string;
  author: string;
  tags?: string[];
}

export interface BlogMeta {
  slug: string;
  title: string;
  description: string;
  date: string;
  author: string;
  tags?: string[];
}
