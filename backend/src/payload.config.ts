import { mongooseAdapter } from '@payloadcms/db-mongodb';
import sharp from 'sharp';
import path from 'path';
import { buildConfig, PayloadRequest } from 'payload';
import { fileURLToPath } from 'url';

import { Categories } from './collections/Categories';
import { Media } from './collections/Media';
import { Pages } from './collections/Pages';
import { Posts } from './collections/Posts';
import { Users } from './collections/Users';
import { Footer } from './Footer/config';
import { Header } from './Header/config';
import { plugins } from './plugins';
import { defaultLexical } from '@/fields/defaultLexical';
import { getServerSideURL } from './utilities/getURL';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

export default buildConfig({
  cors: {
    origins: ['http://localhost:3002'],
    credentials: false,
  },
  admin: {
    components: {
      beforeLogin: ['@/components/BeforeLogin'],
      beforeDashboard: ['@/components/BeforeDashboard'],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
    user: Users.slug,
    livePreview: {
      breakpoints: [
        { label: 'Mobile', name: 'mobile', width: 375, height: 667 },
        { label: 'Tablet', name: 'tablet', width: 768, height: 1024 },
        { label: 'Desktop', name: 'desktop', width: 1440, height: 900 },
      ],
    },
  },
  editor: defaultLexical,
  db: mongooseAdapter({
    url: process.env.DATABASE_URL || '',
  }),
  collections: [Pages, Posts, Media, Categories, Users],
  globals: [Header, Footer],
  plugins,
  secret: process.env.PAYLOAD_SECRET,
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },

  cookies: {
    name: 'payload-token',
    secure: false,
    sameSite: 'lax',
  },
  jobs: {
    access: {
      run: ({ req }: { req: PayloadRequest }): boolean => {
        if (req.user) return true;
        const secret = process.env.CRON_SECRET;
        if (!secret) return false;

        const authHeader = req.headers.get('authorization');
        return authHeader === `Bearer ${secret}`;
      },
    },
    tasks: [],
  },
  // endpoints: [
  //   {
  //     path: '/weather',
  //     method: 'get',
  //     handler: async (req) => {
  //       try {
  //         const city = req.query.city;
  //         console.log('Weather request for city:', city);

  //         if (!city) {
  //           return Response.json(
  //             { error: 'City required' },
  //             { status: 400 }
  //           );
  //         }

  //         const response = await fetch(
  //           `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=imperial&appid=${process.env.WEATHER_API_KEY}`
  //         );

  //         const data = await response.json();
  //         console.log('Weather API response:', data);

  //         return Response.json(data);
  //       } catch (err) {
  //         console.error('Weather endpoint error:', err);
  //         return Response.json(
  //           { error: 'Weather fetch failed' },
  //           { status: 500 }
  //         );
  //       }
  //     },
  //   },
  // ],
  endpoints: [
    {
      path: '/weather',
      method: 'get',
      handler: async (req) => {
        try {
          const { city, lat, lon } = req.query;
          console.log('Weather request:', { city, lat, lon });
          let apiUrl;
          if (lat && lon) {
            // Use coordinates if provided
            apiUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=imperial&appid=${process.env.WEATHER_API_KEY}`;
          } else if (city) {
            // Fallback to city name
            apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=imperial&appid=${process.env.WEATHER_API_KEY}`;
          } else {
            return Response.json(
              { error: 'City or coordinates required' },
              { status: 400 }
            );
          }
          const response = await fetch(apiUrl);
          const data = await response.json();
          console.log('Weather API response:', data);
          return Response.json(data);
        } catch (err) {
          console.error('Weather endpoint error:', err);
          return Response.json(
            { error: 'Weather fetch failed' },
            { status: 500 }
          );
        }
      },
    },
  ],
});
