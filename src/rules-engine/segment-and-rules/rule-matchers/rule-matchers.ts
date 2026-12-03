import type {TGroupSegments} from '../segments.interface';
import {SegmentComparator} from '../segment-comparator/segment-comparator';
import {NullUndefinedUtils} from '../../../utils';

export interface IRuleMatcherSchema<
    TRule extends Record<string, unknown>,
    TValue extends Record<string, unknown>,
    TValueKey extends keyof TRule,
> {
    segmentKeys: readonly { valueSegmentKey: keyof TValue; ruleSegmentKey: keyof TRule }[];
    equalityKeys: readonly { valueKey: keyof TValue; ruleKey: keyof TRule }[];
    valueKeys: readonly TValueKey[];
}

export type TMatchResult<TRule, TValueKey extends keyof TRule> =
    { [K in TValueKey]: TRule[K] | undefined };

export class RuleMatcher<
    TRule extends Record<string, unknown>,
    TValue extends Record<string, unknown>,
    TValueKey extends keyof TRule,
> {
    private _cache = new Map<string, TMatchResult<TRule, TValueKey>>();
    private _sortedRules: TRule[];

    constructor(
        rules: TRule[],
        readonly schema: IRuleMatcherSchema<TRule, TValue, TValueKey>,
    ) {
        this._sortedRules = this._sortBySegmentSpecificity(rules);
    }

    private _sortBySegmentSpecificity(rules: TRule[]): TRule[] {
        const ruleSegmentKeys = this.schema.segmentKeys.map(s => s.ruleSegmentKey);
        return SegmentComparator.deepSortObjectsByGroupSegments(
            rules,
            rule => ruleSegmentKeys.map(key => (rule[key] as TGroupSegments) ?? []),
        );
    }

    match(value: TValue): TMatchResult<TRule, TValueKey> {
        const key = this._cacheKey(value);
        return this._cache.get(key) ?? this._cacheAndReturn(key, value);
    }

    private _cacheKey(value: TValue): string {
        const segParts = this.schema.segmentKeys.map(({ valueSegmentKey }) =>
            SegmentComparator.getGroupSegmentKey(value[valueSegmentKey] as TGroupSegments ?? []),
        );
        const eqParts = this.schema.equalityKeys.map(({ valueKey }) =>
            String(value[valueKey]),
        );
        const parts = [...segParts, ...eqParts];
        return parts.map(p => `${p.length}:${p}`).join('');
    }

    private _cacheAndReturn(key: string, value: TValue): TMatchResult<TRule, TValueKey> {
        const result = this._resolve(value);
        this._cache.set(key, result);
        return result;
    }

    private _resolve(value: TValue): TMatchResult<TRule, TValueKey> {
        const eligibleRules = this._findEligibleRules(value);
        return this._collectFirstDefinedValues(eligibleRules);
    }

    private _findEligibleRules(value: TValue): TRule[] {
        return this._sortedRules.filter(rule =>
            this._equalityKeysMatch(value, rule) &&
            this._allSegmentsIncluded(value, rule),
        );
    }

    private _equalityKeysMatch(value: TValue, rule: TRule): boolean {
        return this.schema.equalityKeys.every(({ valueKey, ruleKey }) =>
            (value[valueKey] as unknown) === (rule[ruleKey] as unknown),
        );
    }

    private _allSegmentsIncluded(value: TValue, rule: TRule): boolean {
        return this.schema.segmentKeys.every(({ valueSegmentKey, ruleSegmentKey }) => {
            const ruleSegs = rule[ruleSegmentKey] as TGroupSegments | null | undefined;
            if (!ruleSegs || ruleSegs.length === 0) {
                return true;
            }
            return SegmentComparator.inclusion(value[valueSegmentKey] as TGroupSegments ?? [], ruleSegs);
        });
    }

    private _collectFirstDefinedValues(rules: TRule[]): TMatchResult<TRule, TValueKey> {
        const result = this._emptyResult();
        const remaining = new Set<TValueKey>(this.schema.valueKeys);

        for (const rule of rules) {
            if (remaining.size === 0) {
                break;
            }
            for (const k of remaining) {
                if (NullUndefinedUtils.isNotNullOrUndefined(rule[k])) {
                    result[k] = rule[k];
                    remaining.delete(k);
                }
            }
        }
        return result;
    }

    private _emptyResult(): TMatchResult<TRule, TValueKey> {
        const result = {} as TMatchResult<TRule, TValueKey>;
        for (const k of this.schema.valueKeys) {
            result[k] = undefined as TMatchResult<TRule, TValueKey>[TValueKey];
        }
        return result;
    }
}
