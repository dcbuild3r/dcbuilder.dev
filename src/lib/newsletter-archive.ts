import {
  findSentNewsletterCampaignForArchive,
  listSentNewsletterCampaigns,
} from '@/services/newsletter';
import { cachePublicData } from '@/lib/public-cache';
import { withDataFallback } from '@/lib/resilient-data';
import { withDatabaseReadRetry } from '@/lib/database-read-retry';

type PublicNewsletterArchiveResult = {
  available: boolean;
  campaigns: Awaited<ReturnType<typeof listSentNewsletterCampaigns>>;
};

type PublicNewsletterCampaign = PublicNewsletterArchiveResult['campaigns'][number];
type CachedNewsletterCampaign = Omit<PublicNewsletterCampaign, 'sentAt' | 'archiveCorrectedAt'> & {
  sentAt: string | null;
  archiveCorrectedAt: string | null;
};
type CachedNewsletterArchiveResult = {
  available: boolean;
  campaigns: CachedNewsletterCampaign[];
};

type PublicNewsletterCampaignResult = {
  available: boolean;
  campaign: Awaited<ReturnType<typeof findSentNewsletterCampaignForArchive>>['campaign'];
  redirectTo: string | null;
};

type PublicNewsletterCampaignDetail = NonNullable<PublicNewsletterCampaignResult['campaign']>;
type CachedNewsletterCampaignDetail = Omit<
  PublicNewsletterCampaignDetail,
  'sentAt' | 'archiveCorrectedAt'
> & {
  sentAt: string | null;
  archiveCorrectedAt: string | null;
};
type CachedNewsletterCampaignResult = {
  available: boolean;
  campaign: CachedNewsletterCampaignDetail | null;
  redirectTo: string | null;
};

function serializeDate(value: Date | string | null | undefined): string | null {
  if (!value) {
    return null;
  }

  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function hydrateDate(value: Date | string | null | undefined): Date | null {
  if (!value) {
    return null;
  }

  if (value instanceof Date) {
    return value;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function serializeCampaign(campaign: PublicNewsletterCampaign): CachedNewsletterCampaign {
  return {
    ...campaign,
    sentAt: serializeDate(campaign.sentAt),
    archiveCorrectedAt: serializeDate(campaign.archiveCorrectedAt),
  };
}

function hydrateCampaign(campaign: CachedNewsletterCampaign): PublicNewsletterCampaign {
  return {
    ...campaign,
    sentAt: hydrateDate(campaign.sentAt),
    archiveCorrectedAt: hydrateDate(campaign.archiveCorrectedAt),
  };
}

function serializeCampaignDetail(
  campaign: PublicNewsletterCampaignDetail
): CachedNewsletterCampaignDetail {
  return {
    ...campaign,
    sentAt: serializeDate(campaign.sentAt),
    archiveCorrectedAt: serializeDate(campaign.archiveCorrectedAt),
  };
}

function hydrateCampaignDetail(
  campaign: CachedNewsletterCampaignDetail
): PublicNewsletterCampaignDetail {
  return {
    ...campaign,
    sentAt: hydrateDate(campaign.sentAt),
    archiveCorrectedAt: hydrateDate(campaign.archiveCorrectedAt),
  };
}

// Keep failures outside the cache so a failed refresh preserves the last good value.
const loadPublicNewsletterArchiveCached = cachePublicData(
  ['newsletter-archive-v2'],
  async (limit: number = 50): Promise<CachedNewsletterArchiveResult> => {
    const campaigns = await withDatabaseReadRetry(() => listSentNewsletterCampaigns(limit));
    return {
      available: true,
      campaigns: campaigns.map(serializeCampaign),
    };
  },
  ['newsletter']
);

export async function loadPublicNewsletterArchive(
  limit: number = 50
): Promise<PublicNewsletterArchiveResult> {
  const result = await withDataFallback(
    'newsletter-archive.list',
    loadPublicNewsletterArchiveCached(limit),
    null,
    { timeoutMs: 12_000 }
  );
  return result
    ? { available: true, campaigns: result.campaigns.map(hydrateCampaign) }
    : { available: false, campaigns: [] };
}

const loadPublicNewsletterCampaignCached = cachePublicData(
  ['newsletter-campaign-v2'],
  async (id: string): Promise<CachedNewsletterCampaignResult> => {
    const result = await withDatabaseReadRetry(() => findSentNewsletterCampaignForArchive(id));
    return {
      available: true,
      campaign: result.campaign ? serializeCampaignDetail(result.campaign) : null,
      redirectTo:
        result.campaign && result.matchedByLegacyId
          ? `/newsletters/${result.campaign.publicSlug}`
          : null,
    };
  },
  ['newsletter']
);

export async function loadPublicNewsletterCampaign(
  id: string
): Promise<PublicNewsletterCampaignResult> {
  const result = await withDataFallback(
    `newsletter-archive.campaign.${id}`,
    loadPublicNewsletterCampaignCached(id),
    null,
    { timeoutMs: 12_000 }
  );
  return result
    ? {
        available: true,
        campaign: result.campaign ? hydrateCampaignDetail(result.campaign) : null,
        redirectTo: result.redirectTo,
      }
    : { available: false, campaign: null, redirectTo: null };
}
