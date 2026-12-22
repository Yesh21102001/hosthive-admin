const backendUrl = process.env.BACKEND_URL || "https://hosthive-backend-9uze.onrender.com";

const nextConfig = {
  devIndicators: { position: "bottom-right" },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${backendUrl}/api/:path*` }];
  },
};

export default nextConfig;
