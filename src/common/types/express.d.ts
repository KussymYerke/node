declare global {
  namespace Express {
    interface Request {
      requestId: string;
      startedAt: bigint;
    }
  }
}

export {};
