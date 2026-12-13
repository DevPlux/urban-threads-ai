ALTER TABLE "public"."User"
ENABLE ROW LEVEL SECURITY;

REVOKE ALL PRIVILEGES
ON TABLE "public"."User"
FROM anon, authenticated;
