import { ObjectId } from 'mongodb';
import {
  DateProposalRecord,
  SelectedVibeSnapshot,
  SiteConfig,
  VibeOption,
} from '@/types/dating';
import {
  cloneDefaultSiteConfig,
  DEFAULT_SITE_CONFIG,
} from './defaultSiteConfig';
import { DbStatus, getDb } from './mongodb';

const SITE_CONFIG_COLLECTION = 'site_config';
const PROPOSALS_COLLECTION = 'date_proposals';
const MAIN_CONFIG_ID = 'main';

type SiteConfigDoc = {
  _id: string;
  config: SiteConfig;
  updatedAt?: Date;
};

type ProposalDoc = {
  _id: ObjectId;
  date: string;
  time: string;
  vibes: string[];
  vibeSnapshots: SelectedVibeSnapshot[];
  note?: string;
  createdAt: Date;
};

export function sanitizeSiteConfig(input: Partial<SiteConfig> | undefined | null): SiteConfig {
  const defaults = cloneDefaultSiteConfig();
  if (!input || typeof input !== 'object') return defaults;

  const sanitizeStrings = (arr: unknown, fallback: string[]) =>
    Array.isArray(arr)
      ? arr.map((s) => String(s).trim()).filter(Boolean)
      : fallback;

  const sanitizeVibes = (arr: unknown): VibeOption[] => {
    if (!Array.isArray(arr)) return defaults.vibeSelector.vibes;
    return arr
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
      .map((item, idx) => {
        const name = String(item.name || `Option ${idx + 1}`).trim();
        const rawId = String(item.id || '').trim();
        const generatedId =
          rawId ||
          name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '') ||
          `vibe-${idx + 1}`;
        return {
          id: generatedId,
          name,
          image: String(item.image || '/assets/surprise_me.jpg').trim(),
          enabled: item.enabled !== false,
        };
      });
  };

  return {
    general: {
      siteTitle: String(input.general?.siteTitle ?? defaults.general.siteTitle),
      siteDescription: String(input.general?.siteDescription ?? defaults.general.siteDescription),
      footerText: String(input.general?.footerText ?? defaults.general.footerText),
    },
    welcome: {
      headline: String(input.welcome?.headline ?? defaults.welcome.headline),
      subtitle: String(input.welcome?.subtitle ?? defaults.welcome.subtitle),
      yesButtonText: String(input.welcome?.yesButtonText ?? defaults.welcome.yesButtonText),
      noButtonTexts: (() => {
        const list = sanitizeStrings(input.welcome?.noButtonTexts, defaults.welcome.noButtonTexts);
        return list.length > 0 ? list : defaults.welcome.noButtonTexts;
      })(),
    },
    yesConfirmation: {
      emoji: String(input.yesConfirmation?.emoji ?? defaults.yesConfirmation.emoji),
      headline: String(input.yesConfirmation?.headline ?? defaults.yesConfirmation.headline),
      quote: String(input.yesConfirmation?.quote ?? defaults.yesConfirmation.quote),
      buttonText: String(input.yesConfirmation?.buttonText ?? defaults.yesConfirmation.buttonText),
    },
    datePicker: {
      headline: String(input.datePicker?.headline ?? defaults.datePicker.headline),
      subtitle: String(input.datePicker?.subtitle ?? defaults.datePicker.subtitle),
      dateLabel: String(input.datePicker?.dateLabel ?? defaults.datePicker.dateLabel),
      timeLabel: String(input.datePicker?.timeLabel ?? defaults.datePicker.timeLabel),
      hintText: String(input.datePicker?.hintText ?? defaults.datePicker.hintText),
      selectedHintText: String(input.datePicker?.selectedHintText ?? defaults.datePicker.selectedHintText),
      buttonText: String(input.datePicker?.buttonText ?? defaults.datePicker.buttonText),
    },
    vibeSelector: {
      headline: String(input.vibeSelector?.headline ?? defaults.vibeSelector.headline),
      subtitle: String(input.vibeSelector?.subtitle ?? defaults.vibeSelector.subtitle),
      buttonText: String(input.vibeSelector?.buttonText ?? defaults.vibeSelector.buttonText),
      footerQuote: String(input.vibeSelector?.footerQuote ?? defaults.vibeSelector.footerQuote),
      vibes: sanitizeVibes(input.vibeSelector?.vibes),
    },
    confirmation: {
      headline: String(input.confirmation?.headline ?? defaults.confirmation.headline),
      subtitle: String(input.confirmation?.subtitle ?? defaults.confirmation.subtitle),
      quote: String(input.confirmation?.quote ?? defaults.confirmation.quote),
      buttonText: String(input.confirmation?.buttonText ?? defaults.confirmation.buttonText),
    },
    seal: {
      headline: String(input.seal?.headline ?? defaults.seal.headline),
      subtitle: String(input.seal?.subtitle ?? defaults.seal.subtitle),
      treatyTitle: String(input.seal?.treatyTitle ?? defaults.seal.treatyTitle),
      treatySubtitle: String(input.seal?.treatySubtitle ?? defaults.seal.treatySubtitle),
      promises: (() => {
        const list = sanitizeStrings(input.seal?.promises, defaults.seal.promises);
        return list.length > 0 ? list : defaults.seal.promises;
      })(),
      buttonText: String(input.seal?.buttonText ?? defaults.seal.buttonText),
      holdHint: String(input.seal?.holdHint ?? defaults.seal.holdHint),
      stampText: String(input.seal?.stampText ?? defaults.seal.stampText),
      processingSteps: (() => {
        const list = sanitizeStrings(input.seal?.processingSteps, defaults.seal.processingSteps);
        return list.length > 0 ? list : defaults.seal.processingSteps;
      })(),
    },
    success: {
      headline: String(input.success?.headline ?? defaults.success.headline),
      subtitle: String(input.success?.subtitle ?? defaults.success.subtitle),
      quote: String(input.success?.quote ?? defaults.success.quote),
      resetButtonText: String(input.success?.resetButtonText ?? defaults.success.resetButtonText),
    },
  };
}

export async function getSiteConfigWithStatus(): Promise<{ config: SiteConfig; dbStatus: DbStatus }> {
  const { db, status } = await getDb();
  if (!db) {
    return { config: cloneDefaultSiteConfig(), dbStatus: status };
  }

  try {
    const col = db.collection<SiteConfigDoc>(SITE_CONFIG_COLLECTION);
    const existing = await col.findOne({ _id: MAIN_CONFIG_ID });
    if (!existing) {
      const seeded = cloneDefaultSiteConfig();
      await col.insertOne({
        _id: MAIN_CONFIG_ID,
        config: seeded,
        updatedAt: new Date(),
      });
      return { config: seeded, dbStatus: status };
    }

    return { config: sanitizeSiteConfig(existing.config), dbStatus: status };
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Failed reading site config';
    return {
      config: cloneDefaultSiteConfig(),
      dbStatus: { ...status, connected: false, message: msg },
    };
  }
}

export async function getSiteConfig(): Promise<SiteConfig> {
  const { config } = await getSiteConfigWithStatus();
  return config;
}

export async function saveSiteConfig(input: Partial<SiteConfig>): Promise<SiteConfig> {
  const { db, status } = await getDb();
  if (!db) {
    throw new Error(status.message || 'Database not connected');
  }

  const sanitized = sanitizeSiteConfig(input);
  const col = db.collection<SiteConfigDoc>(SITE_CONFIG_COLLECTION);
  await col.updateOne(
    { _id: MAIN_CONFIG_ID },
    { $set: { config: sanitized, updatedAt: new Date() } },
    { upsert: true }
  );

  return sanitized;
}

export async function resetSiteConfig(): Promise<SiteConfig> {
  return saveSiteConfig(DEFAULT_SITE_CONFIG);
}

export async function createProposal(payload: {
  date: string;
  time: string;
  vibes: string[];
  note?: string;
}): Promise<{ record: DateProposalRecord | null; savedToDb: boolean; dbStatus: DbStatus }> {
  const { config, dbStatus } = await getSiteConfigWithStatus();
  const vibeSnapshots: SelectedVibeSnapshot[] = payload.vibes.map((id) => {
    const match = config.vibeSelector.vibes.find((v) => v.id === id);
    return {
      id,
      name: match?.name || id,
    };
  });

  const { db } = await getDb();
  if (!db) {
    return { record: null, savedToDb: false, dbStatus };
  }

  const col = db.collection<Omit<ProposalDoc, '_id'>>(PROPOSALS_COLLECTION);
  const now = new Date();
  const doc = {
    date: String(payload.date || '').trim(),
    time: String(payload.time || '').trim(),
    vibes: payload.vibes,
    vibeSnapshots,
    note: payload.note ? String(payload.note).trim().slice(0, 500) : '',
    createdAt: now,
  };

  const result = await col.insertOne(doc);
  return {
    record: {
      _id: result.insertedId.toString(),
      ...doc,
      createdAt: now.toISOString(),
    },
    savedToDb: true,
    dbStatus,
  };
}

export async function getProposals(): Promise<{ proposals: DateProposalRecord[]; dbStatus: DbStatus }> {
  const { db, status } = await getDb();
  if (!db) {
    return { proposals: [], dbStatus: status };
  }

  const col = db.collection<ProposalDoc>(PROPOSALS_COLLECTION);
  const docs = await col.find({}).sort({ createdAt: -1 }).toArray();

  const proposals: DateProposalRecord[] = docs.map((doc) => ({
    _id: doc._id.toString(),
    date: doc.date,
    time: doc.time,
    vibes: Array.isArray(doc.vibes) ? doc.vibes : [],
    vibeSnapshots: Array.isArray(doc.vibeSnapshots)
      ? doc.vibeSnapshots.map((v) => ({ id: v.id, name: v.name }))
      : [],
    note: doc.note || '',
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : String(doc.createdAt || ''),
  }));

  return { proposals, dbStatus: status };
}

export async function deleteProposalById(id: string): Promise<boolean> {
  const { db, status } = await getDb();
  if (!db) {
    throw new Error(status.message || 'Database not connected');
  }
  if (!ObjectId.isValid(id)) {
    return false;
  }

  const col = db.collection<ProposalDoc>(PROPOSALS_COLLECTION);
  const result = await col.deleteOne({ _id: new ObjectId(id) });
  return result.deletedCount > 0;
}

export async function deleteAllProposals(): Promise<number> {
  const { db, status } = await getDb();
  if (!db) {
    throw new Error(status.message || 'Database not connected');
  }

  const col = db.collection<ProposalDoc>(PROPOSALS_COLLECTION);
  const result = await col.deleteMany({});
  return result.deletedCount;
}
