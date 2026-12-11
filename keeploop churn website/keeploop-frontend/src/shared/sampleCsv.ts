import { REQUIRED_CSV_COLUMNS } from './constants';
import { buildCsvDocument } from './csvParser';
import { generateDemoDataset } from './demoDataset';

/**
 * Serializes the built-in 50-row simulated India OTT dataset into a 44-column CSV string
 * matching the exact schema expected by KeepLoop's upload and scoring endpoints.
 */
export function buildSampleIndiaCsv(): string {
  const records = generateDemoDataset();
  const rows = records.map((r) => [
    r.accountId,
    r.region,
    r.subRegion,
    r.country,
    r.countryCode,
    r.accountCreatedDate,
    r.currentPlanStartDate,
    r.accountStatus,
    r.nextBillingDate ?? '',
    r.cancellationRequestDate ?? '',
    r.membershipEndDate ?? '',
    r.previousCancellations,
    r.lastRejoinedDate ?? '',
    r.subscriptionPlan,
    r.monthlyPrice,
    r.currency,
    r.billingChannel,
    r.billingPartner,
    r.paymentMethod,
    r.paymentAppOrCardType,
    r.autoRenewalEnabled,
    r.lastPaymentDate,
    r.lastPaymentStatus,
    r.lastPaymentFailureReason ?? '',
    r.paymentFailuresLast90Days,
    r.extraMemberSlots,
    r.primaryEmailVerified,
    r.recoveryPhoneAdded,
    r.numberOfProfiles,
    r.hasKidsProfile,
    r.primaryLanguage,
    r.autoplayNextEpisode,
    r.mostUsedDevice,
    r.usesSmartTv,
    r.signedInDevicesLast90Days,
    r.lastDeviceActiveDate,
    r.lastWatchDate,
    r.lastTitleWatched,
    r.topGenreWatched,
    r.watchMinutesLast30Days,
    r.watchMinutesPrevious30Days,
    r.viewingSessionsLast30Days,
    r.titlesWatchedLast30Days,
    r.ratingsGivenLast30Days,
  ]);
  return buildCsvDocument([...REQUIRED_CSV_COLUMNS], rows);
}
