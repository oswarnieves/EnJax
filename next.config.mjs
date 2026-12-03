/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Hostinger (y cualquier servidor Node) ejecuta la app en modo standalone.
  output: "standalone",
};

export default nextConfig;
