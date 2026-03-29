// pages/robots.txt.js
export default function Robots() {}

export async function getServerSideProps({ res }) {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://aipulse.xyz";
  const content = `User-agent: *
Allow: /
Sitemap: ${baseUrl}/sitemap.xml`;

  res.setHeader("Content-Type", "text/plain");
  res.write(content);
  res.end();
  return { props: {} };
}
