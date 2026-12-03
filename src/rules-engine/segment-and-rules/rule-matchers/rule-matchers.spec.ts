import type { IRuleMatcherSchema} from './rule-matchers';
import {RuleMatcher} from './rule-matchers';
import type {TGroupSegments} from '../segments.interface';

interface ITestRule {
    [key: string]: unknown;
    segments: TGroupSegments;
    category: string;
    price: number | undefined;
    label: string | undefined;
}

interface ITestValue {
    [key: string]: unknown;
    segments: TGroupSegments;
    category: string;
}

type TValueKey = 'price' | 'label';

const SCHEMA: IRuleMatcherSchema<ITestRule, ITestValue, TValueKey> = {
    segmentKeys: [{valueSegmentKey: 'segments', ruleSegmentKey: 'segments'}] as const,
    equalityKeys: [{valueKey: 'category', ruleKey: 'category'}] as const,
    valueKeys: ['price', 'label'] as const,
};

describe('RuleMatcher', () => {

    describe('match', () => {

        it('should_return_undefined_values_when_no_rules_exist', () => {
            const matcher = new RuleMatcher<ITestRule, ITestValue, TValueKey>([], SCHEMA);
            const result = matcher.match({segments: [], category: 'A'});
            expect(result).toEqual({price: undefined, label: undefined});
        });

        it('should_match_rule_with_empty_segments_as_catch_all', () => {
            const rules: ITestRule[] = [
                {segments: [], category: 'A', price: 100, label: 'default'},
            ];
            const matcher = new RuleMatcher(rules, SCHEMA);
            const result = matcher.match({segments: [], category: 'A'});
            expect(result).toEqual({price: 100, label: 'default'});
        });

        it('should_not_match_rule_with_different_equality_key', () => {
            const rules: ITestRule[] = [
                {segments: [], category: 'B', price: 200, label: 'wrong'},
            ];
            const matcher = new RuleMatcher(rules, SCHEMA);
            const result = matcher.match({segments: [], category: 'A'});
            expect(result).toEqual({price: undefined, label: undefined});
        });

        it('should_match_rule_when_value_segments_include_rule_segments', () => {
            const rules: ITestRule[] = [
                {
                    segments: [{level: 1, value: 'fr'}],
                    category: 'A',
                    price: 50,
                    label: 'france',
                },
            ];
            const matcher = new RuleMatcher(rules, SCHEMA);
            const result = matcher.match({
                segments: [{level: 1, value: 'fr'}, {level: 2, value: 'paris'}],
                category: 'A',
            });
            expect(result).toEqual({price: 50, label: 'france'});
        });

        it('should_not_match_rule_when_value_segments_do_not_include_rule_segments', () => {
            const rules: ITestRule[] = [
                {
                    segments: [{level: 1, value: 'fr'}, {level: 2, value: 'paris'}],
                    category: 'A',
                    price: 50,
                    label: 'paris',
                },
            ];
            const matcher = new RuleMatcher(rules, SCHEMA);
            const result = matcher.match({
                segments: [{level: 1, value: 'fr'}],
                category: 'A',
            });
            expect(result).toEqual({price: undefined, label: undefined});
        });

        it('should_prefer_more_specific_rule_over_general_rule', () => {
            const rules: ITestRule[] = [
                {segments: [], category: 'A', price: 100, label: 'general'},
                {
                    segments: [{level: 1, value: 'fr'}],
                    category: 'A',
                    price: 50,
                    label: 'france',
                },
            ];
            const matcher = new RuleMatcher(rules, SCHEMA);
            const result = matcher.match({
                segments: [{level: 1, value: 'fr'}],
                category: 'A',
            });
            expect(result).toEqual({price: 50, label: 'france'});
        });

        it('should_collect_values_from_multiple_rules_when_first_has_undefined', () => {
            const rules: ITestRule[] = [
                {segments: [], category: 'A', price: 100, label: 'fallback'},
                {
                    segments: [{level: 1, value: 'fr'}],
                    category: 'A',
                    price: 50,
                    label: undefined,
                },
            ];
            const matcher = new RuleMatcher(rules, SCHEMA);
            const result = matcher.match({
                segments: [{level: 1, value: 'fr'}],
                category: 'A',
            });
            // price from specific rule, label from general fallback
            expect(result.price).toBe(50);
            expect(result.label).toBe('fallback');
        });

        it('should_return_same_result_on_repeated_calls_with_same_input', () => {
            const rules: ITestRule[] = [
                {segments: [], category: 'A', price: 10, label: 'cached'},
            ];
            const matcher = new RuleMatcher(rules, SCHEMA);
            const value: ITestValue = {segments: [], category: 'A'};
            const result1 = matcher.match(value);
            const result2 = matcher.match(value);
            expect(result1).toEqual(result2);
        });

        it('should_handle_multiple_equality_keys', () => {
            interface IMultiRule {
                [key: string]: unknown;
                segments: TGroupSegments;
                category: string;
                region: string;
                price: number | undefined;
            }
            interface IMultiValue {
                [key: string]: unknown;
                segments: TGroupSegments;
                category: string;
                region: string;
            }
            const multiSchema: IRuleMatcherSchema<IMultiRule, IMultiValue, 'price'> = {
                segmentKeys: [{valueSegmentKey: 'segments', ruleSegmentKey: 'segments'}] as const,
                equalityKeys: [
                    {valueKey: 'category', ruleKey: 'category'},
                    {valueKey: 'region', ruleKey: 'region'},
                ] as const,
                valueKeys: ['price'] as const,
            };
            const rules: IMultiRule[] = [
                {segments: [], category: 'A', region: 'EU', price: 100},
                {segments: [], category: 'A', region: 'US', price: 200},
            ];
            const matcher = new RuleMatcher(rules, multiSchema);
            expect(matcher.match({segments: [], category: 'A', region: 'EU'}).price).toBe(100);
            expect(matcher.match({segments: [], category: 'A', region: 'US'}).price).toBe(200);
        });

        it('should_handle_rules_with_all_undefined_value_keys', () => {
            const rules: ITestRule[] = [
                {segments: [], category: 'A', price: undefined, label: undefined},
            ];
            const matcher = new RuleMatcher(rules, SCHEMA);
            const result = matcher.match({segments: [], category: 'A'});
            expect(result).toEqual({price: undefined, label: undefined});
        });

        it('should_match_against_empty_rule_segments_as_wildcard', () => {
            const rules: ITestRule[] = [
                {segments: [], category: 'A', price: 999, label: 'wildcard'},
            ];
            const matcher = new RuleMatcher(rules, SCHEMA);
            const result = matcher.match({
                segments: [{level: 1, value: 'fr'}, {level: 2, value: 'paris'}],
                category: 'A',
            });
            expect(result).toEqual({price: 999, label: 'wildcard'});
        });

        it('should_handle_no_segment_keys_in_schema', () => {
            interface INoSegRule {
                [key: string]: unknown;
                category: string;
                price: number | undefined;
            }
            interface INoSegValue {
                [key: string]: unknown;
                category: string;
            }
            const noSegSchema: IRuleMatcherSchema<INoSegRule, INoSegValue, 'price'> = {
                segmentKeys: [] as const,
                equalityKeys: [{valueKey: 'category', ruleKey: 'category'}] as const,
                valueKeys: ['price'] as const,
            };
            const rules: INoSegRule[] = [
                {category: 'A', price: 42},
            ];
            const matcher = new RuleMatcher(rules, noSegSchema);
            expect(matcher.match({category: 'A'}).price).toBe(42);
        });
    });
});
