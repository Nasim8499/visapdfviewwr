DROP POLICY IF EXISTS "public read country docs" ON public.country_documents;
CREATE POLICY "signed-in read country docs" ON public.country_documents FOR SELECT TO authenticated USING (auth.uid() IS NOT NULL);
REVOKE SELECT ON public.country_documents FROM anon;
DROP POLICY IF EXISTS "public read country-docs bucket" ON storage.objects;
CREATE POLICY "signed-in read country-docs bucket" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'country-docs' AND (select auth.uid()) IS NOT NULL);