/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  webpack: (config, { dev }) => {
    if (dev) {
      // Вариант 1: полностью отключить кеш на диске (надежно убирает ENOENT)
      config.cache = false;

      // Вариант 2 (мягкий): хранить кеш в памяти
      // config.cache = { type: 'memory' };
    }
    return config;
  },
};

export default nextConfig;
