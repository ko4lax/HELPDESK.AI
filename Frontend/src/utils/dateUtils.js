/**
 * Unified Date Utility for HELPDESK.AI.
 * Normalizes Supabase timestamp variants so Safari can parse them reliably.
 */

const normalizeDateString = (str) => {
    let s = String(str || '').trim();

    // Replace a space separator with T.
    s = s.replace(/^(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2}:\d{2})/, '$1T$2');

    // Truncate microseconds to milliseconds.
    s = s.replace(/(\.\d{3})\d+/, '$1');

    // Insert colon in compact timezone offsets.
    s = s.replace(/([+-])(\d{2})(\d{2})$/, '$1$2:$3');

    // If no timezone is present, treat the timestamp as UTC.
    if (!/Z|[+-]\d{2}:\d{2}$/.test(s)) {
        s += 'Z';
    }

    return s;
};

export const parseDate = (dateStr) => {
    if (!dateStr) return null;

    if (dateStr instanceof Date) {
        return Number.isNaN(dateStr.getTime()) ? null : dateStr;
    }

    const str = String(dateStr).trim();
    if (!str) return null;

    if (/^\d+$/.test(str)) {
        const num = parseInt(str, 10);
        const ms = num > 1e12 ? num : num * 1000;
        const epochDate = new Date(ms);
        return Number.isNaN(epochDate.getTime()) ? null : epochDate;
    }

    const slashDate = str.replace(/^(\d{4})\/(\d{1,2})\/(\d{1,2})/, (_, y, m, d) =>
        `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`
    );

    const normalized = normalizeDateString(slashDate);
    const date = new Date(normalized);
    return Number.isNaN(date.getTime()) ? null : date;
};

export const formatTimelineDate = (dateStr) => {
    const date = parseDate(dateStr) || new Date();

    return date.toLocaleString(undefined, {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
    });
};

export const getTimeZoneAbbr = () => {
    try {
        return new Intl.DateTimeFormat('en-US', {
            timeZoneName: 'short'
        })
            .formatToParts(new Date())
            .find((part) => part.type === 'timeZoneName')?.value || 'UTC';
    } catch (_e) {
        return 'UTC';
    }
};

export const formatFullTimestamp = (dateStr) => {
    return `${formatTimelineDate(dateStr)} (${getTimeZoneAbbr()})`;
};

export const isValidDate = (dateStr) => {
    return parseDate(dateStr) !== null;
};

export const getRelativeTime = (dateStr) => {
    const date = parseDate(dateStr);
    if (!date) return 'Unknown';

    const diffMs = Date.now() - date.getTime();
    if (diffMs < 60 * 1000) return 'Just now';

    const diffMinutes = Math.floor(diffMs / (60 * 1000));
    if (diffMinutes < 60) return `${diffMinutes} minute${diffMinutes === 1 ? '' : 's'} ago`;

    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;

    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;

    return formatTimelineDate(date);
};

export const safeParseDateForSort = (dateStr) => {
    return parseDate(dateStr) ?? new Date(0);
};
