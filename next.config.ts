import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // La sección «IA» se unió a Tecnología: los enlaces antiguos siguen funcionando.
  async redirects() {
    return [
      { source: "/categoria/ia", destination: "/categoria/tecnologia", permanent: false }
    ];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" }
    ]
  }
};

export default nextConfig;
