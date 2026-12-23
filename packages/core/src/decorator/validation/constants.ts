/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

/**
 * Codes of the validation issues that are specific to a preset.
 */
export const PresetIssueCode = {
    /**
     * `match.on` names another target than the handler array it is in. The
     * `data` of the issue has the accepted one as `allowedOn`.
     */
    HANDLER_TARGET_MISMATCH: 'handler_target_mismatch',
} as const;
// eslint-disable-next-line @tada5hi/type-declaration-location -- Same name for the values and their union.
export type PresetIssueCode = typeof PresetIssueCode[keyof typeof PresetIssueCode];
