import { Db, MongoClient } from 'mongodb';

declare global {
  var __mongoClientPromise: Promise<MongoClient> | undefined;
  var __mongoUriUsed: string | undefined;
}

export type DbStatus = {
  configured: boolean;
  connected: boolean;
  databaseName: string;
  message: string;
};

function isPlaceholderUri(uri: string): boolean {
  const lower = uri.toLowerCase();
  return (
    !uri ||
    lower.includes('<username>') ||
    lower.includes('<password>') ||
    lower.includes('<cluster-url>') ||
    lower.includes('username:password@cluster')
  );
}

export function getDatabaseName(uri?: string): string {
  const envDb = process.env.MONGODB_DB?.trim();
  if (envDb) return envDb;

  if (uri) {
    try {
      const match = uri.match(/mongodb(?:\+srv)?:\/\/[^/]+\/([^?]+)/i);
      if (match && match[1]) {
        return decodeURIComponent(match[1]);
      }
    } catch {
      // ignore parse fallback
    }
  }
  return 'crazy_date_proposal';
}

export async function getMongoClient(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI?.trim() || '';
  if (isPlaceholderUri(uri)) {
    throw new Error('MONGODB_URI is not configured in .env (still using placeholder or empty value).');
  }

  if (!globalThis.__mongoClientPromise || globalThis.__mongoUriUsed !== uri) {
    const client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
    });
    globalThis.__mongoUriUsed = uri;
    globalThis.__mongoClientPromise = client.connect().catch((err) => {
      globalThis.__mongoClientPromise = undefined;
      throw err;
    });
  }

  return globalThis.__mongoClientPromise;
}

export async function getDb(): Promise<{ db: Db | null; status: DbStatus }> {
  const uri = process.env.MONGODB_URI?.trim() || '';
  const databaseName = getDatabaseName(uri);

  if (isPlaceholderUri(uri)) {
    return {
      db: null,
      status: {
        configured: false,
        connected: false,
        databaseName,
        message: 'Add your MongoDB Atlas connection string to MONGODB_URI in .env to enable persistent storage.',
      },
    };
  }

  try {
    const client = await getMongoClient();
    const db = client.db(databaseName);
    await db.command({ ping: 1 });
    return {
      db,
      status: {
        configured: true,
        connected: true,
        databaseName,
        message: 'Connected to MongoDB Atlas',
      },
    };
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : 'Unable to connect to MongoDB Atlas';
    return {
      db: null,
      status: {
        configured: true,
        connected: false,
        databaseName,
        message: errMsg,
      },
    };
  }
}
