-- Homepage section visibility must be readable by the storefront, including inactive rows.
-- The table contains only public-facing merchandising content and display configuration.
drop policy if exists "Public read visible homepage sections" on public.homepage_sections;
create policy "Public read homepage section configuration"
on public.homepage_sections
for select
to anon, authenticated
using (true);
