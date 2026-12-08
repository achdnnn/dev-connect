-- Seed untuk lingkungan lokal Supabase CLI.
-- Migration adalah sumber kebenaran skema; file ini hanya berisi data contoh/katalog.
-- Jangan menyimpan kredensial, data produksi, atau data pribadi di sini.

-- Katalog skill Phase 1. Aman dijalankan ulang setelah `supabase db reset`.
insert into public.skills (name, slug)
values
  ('Accessibility', 'accessibility'),
  ('AWS', 'aws'),
  ('Data Analysis', 'data-analysis'),
  ('DevOps', 'devops'),
  ('Docker', 'docker'),
  ('Figma', 'figma'),
  ('Go', 'go'),
  ('GraphQL', 'graphql'),
  ('Java', 'java'),
  ('JavaScript', 'javascript'),
  ('Kotlin', 'kotlin'),
  ('Machine Learning', 'machine-learning'),
  ('Next.js', 'nextjs'),
  ('Node.js', 'nodejs'),
  ('PostgreSQL', 'postgresql'),
  ('Product Management', 'product-management'),
  ('Python', 'python'),
  ('React', 'react'),
  ('REST API', 'rest-api'),
  ('Rust', 'rust'),
  ('Supabase', 'supabase'),
  ('Tailwind CSS', 'tailwind-css'),
  ('Technical Writing', 'technical-writing'),
  ('Testing', 'testing'),
  ('TypeScript', 'typescript'),
  ('UI/UX Design', 'ui-ux-design')
on conflict (slug) do nothing;
