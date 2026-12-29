import type { Core } from '@strapi/strapi';

const config = ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Middlewares => {
  // The admin panel may only show images from addresses listed here (Content Security
  // Policy). Take the Supabase address from SUPABASE_PUBLIC_URL, which uploads already
  // need, so there is no second variable that can be missing or written differently.
  let supabaseOrigin: string | null = null;
  try {
    supabaseOrigin = new URL(env('SUPABASE_PUBLIC_URL', '')).origin; // e.g. https://abc.supabase.co
  } catch {
    // not set (e.g. a fresh checkout): the admin just won't show Supabase thumbnails
  }
  const mediaSources = ["'self'", 'data:', 'blob:', 'market-assets.strapi.io', ...(supabaseOrigin ? [supabaseOrigin] : [])];

  return [
    'strapi::logger',
    'strapi::errors',
    {
      name: 'strapi::security',
      config: {
        contentSecurityPolicy: {
          useDefaults: true,
          directives: {
            'connect-src': ["'self'", 'https:'],
            'img-src': mediaSources,
            'media-src': mediaSources,
            upgradeInsecureRequests: null,
          },
        },
      },
    },
    'strapi::cors',
    'strapi::poweredBy',
    'strapi::query',
    'strapi::body',
    'strapi::session',
    'strapi::favicon',
    'strapi::public',
  ];
};

export default config;
