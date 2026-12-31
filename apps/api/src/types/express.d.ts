// Express `req.user` augmentation — requireAuth pass korle session user
// ei property-te thake, tai sob protected route typed vabe access korte pare.
// Why .d.ts: type-only change, runtime code e kono effect nei.

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        name: string;
        email: string;
        emailVerified: boolean;
        createdAt: Date;
        role?: string;
        status?: string | null;
      };
    }
  }
};

export {};
