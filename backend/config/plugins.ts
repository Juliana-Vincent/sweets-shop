import type { Core } from '@strapi/strapi';

const config = ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Plugin => ({
  upload: {
    config: {
      provider: "aws-s3",
      providerOptions: {
        // Public URL prefix that Strapi stores with each file
        baseUrl: env("SUPABASE_PUBLIC_URL"),
        s3Options: {
          endpoint: env("SUPABASE_S3_ENDPOINT"),
          region: env("SUPABASE_S3_REGION"),
          forcePathStyle: true, // required by Supabase
          credentials: {
            accessKeyId: env("SUPABASE_S3_ACCESS_KEY_ID"),
            secretAccessKey: env("SUPABASE_S3_SECRET"),
          },
          params: {
            Bucket: env("SUPABASE_BUCKET"),
            // No ACL here: Supabase doesn't support it, the bucket itself is public
          },
        },
      },
      actionOptions: { upload: {}, uploadStream: {}, delete: {} },
    },
  },
  email: {
    config: {
      provider: "nodemailer",
      providerOptions: {
        host: env("SMTP_HOST"),
        port: env.int("SMTP_PORT", 465),
        secure: true,
        auth: {
          user: env("SMTP_USERNAME"),
          pass: env("SMTP_PASSWORD"),
        },
      },
      settings: {
        defaultFrom: env("EMAIL_FROM"),
        defaultReplyTo: env("EMAIL_REPLY_TO"),
      },
    },
  },
  "users-permissions": {
    config: {
      register: {
        allowedFields: ["fullName", "phone", "marketingConsent"],
      },
    },
  },
});

export default config;
