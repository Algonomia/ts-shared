import {SegmentComparator} from './segment-comparator';
import type {TGroupSegments, IMatchSegment} from '../segments.interface';

describe('SegmentComparator', () => {

    describe('segment_comparator', () => {
        it('should_return_0_for_identical_segments', () => {
            const seg: IMatchSegment = {level: 1, value: 'a'};
            expect(SegmentComparator.segmentComparator(seg, seg)).toBe(0);
        });

        it('should_sort_by_level_descending_when_levels_differ', () => {
            const seg1: IMatchSegment = {level: 1, value: 'a'};
            const seg2: IMatchSegment = {level: 3, value: 'a'};
            // segment_2.level - segment_1.level = 3 - 1 = 2 > 0
            expect(SegmentComparator.segmentComparator(seg1, seg2)).toBeGreaterThan(0);
            expect(SegmentComparator.segmentComparator(seg2, seg1)).toBeLessThan(0);
        });

        it('should_sort_by_value_ascending_when_levels_are_equal', () => {
            const seg1: IMatchSegment = {level: 1, value: 'a'};
            const seg2: IMatchSegment = {level: 1, value: 'b'};
            expect(SegmentComparator.segmentComparator(seg1, seg2)).toBe(-1);
            expect(SegmentComparator.segmentComparator(seg2, seg1)).toBe(1);
        });

        it('should_return_0_when_level_and_value_are_both_equal', () => {
            const seg1: IMatchSegment = {level: 2, value: 'x'};
            const seg2: IMatchSegment = {level: 2, value: 'x'};
            expect(SegmentComparator.segmentComparator(seg1, seg2)).toBe(0);
        });
    });

    describe('equal', () => {
        it('should_return_true_for_two_empty_groups', () => {
            expect(SegmentComparator.equal([], [])).toBe(true);
        });

        it('should_return_true_for_identical_groups', () => {
            const group: TGroupSegments = [
                {level: 1, value: 'a'},
                {level: 2, value: 'b'},
            ];
            expect(SegmentComparator.equal(group, group)).toBe(true);
        });

        it('should_return_true_for_groups_with_same_segments_in_different_order', () => {
            const left: TGroupSegments = [{level: 1, value: 'a'}, {level: 2, value: 'b'}];
            const right: TGroupSegments = [{level: 2, value: 'b'}, {level: 1, value: 'a'}];
            expect(SegmentComparator.equal(left, right)).toBe(true);
        });

        it('should_return_false_when_lengths_differ', () => {
            const left: TGroupSegments = [{level: 1, value: 'a'}];
            const right: TGroupSegments = [{level: 1, value: 'a'}, {level: 2, value: 'b'}];
            expect(SegmentComparator.equal(left, right)).toBe(false);
        });

        it('should_return_false_when_values_differ', () => {
            const left: TGroupSegments = [{level: 1, value: 'a'}];
            const right: TGroupSegments = [{level: 1, value: 'b'}];
            expect(SegmentComparator.equal(left, right)).toBe(false);
        });

        it('should_return_false_when_levels_differ', () => {
            const left: TGroupSegments = [{level: 1, value: 'a'}];
            const right: TGroupSegments = [{level: 2, value: 'a'}];
            expect(SegmentComparator.equal(left, right)).toBe(false);
        });
    });

    describe('inclusion', () => {
        it('should_return_true_when_container_is_empty', () => {
            const included: TGroupSegments = [{level: 1, value: 'a'}];
            expect(SegmentComparator.inclusion(included, [])).toBe(true);
        });

        it('should_return_true_when_both_are_empty', () => {
            expect(SegmentComparator.inclusion([], [])).toBe(true);
        });

        it('should_return_true_when_included_contains_all_container_segments', () => {
            const included: TGroupSegments = [{level: 1, value: 'a'}, {level: 2, value: 'b'}, {level: 3, value: 'c'}];
            const container: TGroupSegments = [{level: 1, value: 'a'}, {level: 2, value: 'b'}];
            expect(SegmentComparator.inclusion(included, container)).toBe(true);
        });

        it('should_return_false_when_included_is_missing_a_container_segment', () => {
            const included: TGroupSegments = [{level: 1, value: 'a'}];
            const container: TGroupSegments = [{level: 1, value: 'a'}, {level: 2, value: 'b'}];
            expect(SegmentComparator.inclusion(included, container)).toBe(false);
        });

        it('should_return_false_when_included_is_empty_but_container_is_not', () => {
            const container: TGroupSegments = [{level: 1, value: 'a'}];
            expect(SegmentComparator.inclusion([], container)).toBe(false);
        });

        it('should_match_on_both_level_and_value', () => {
            const included: TGroupSegments = [{level: 1, value: 'a'}];
            const container: TGroupSegments = [{level: 1, value: 'b'}];
            expect(SegmentComparator.inclusion(included, container)).toBe(false);
        });
    });

    describe('getGroupSegmentKey', () => {
        it('should_return_empty_string_for_empty_group', () => {
            expect(SegmentComparator.getGroupSegmentKey([])).toBe('');
        });

        it('should_generate_key_for_single_segment', () => {
            const group: TGroupSegments = [{level: 1, value: 'a'}];
            const key = SegmentComparator.getGroupSegmentKey(group);
            expect(key).toContain('1:a');
            expect(typeof key).toBe('string');
        });

        it('should_generate_deterministic_key_regardless_of_input_order', () => {
            const group1: TGroupSegments = [{level: 1, value: 'a'}, {level: 2, value: 'b'}];
            const group2: TGroupSegments = [{level: 2, value: 'b'}, {level: 1, value: 'a'}];
            expect(SegmentComparator.getGroupSegmentKey(group1)).toBe(SegmentComparator.getGroupSegmentKey(group2));
        });

        it('should_produce_different_keys_for_different_segments', () => {
            const group1: TGroupSegments = [{level: 1, value: 'a'}];
            const group2: TGroupSegments = [{level: 1, value: 'b'}];
            expect(SegmentComparator.getGroupSegmentKey(group1)).not.toBe(SegmentComparator.getGroupSegmentKey(group2));
        });

        it('should_filter_out_segments_with_null_or_undefined_values', () => {
            const group: TGroupSegments = [
                {level: 1, value: 'a'},
                {level: 2, value: undefined as unknown as string},
                {level: undefined as unknown as number, value: 'b'},
            ];
            const cleanGroup: TGroupSegments = [{level: 1, value: 'a'}];
            expect(SegmentComparator.getGroupSegmentKey(group)).toBe(SegmentComparator.getGroupSegmentKey(cleanGroup));
        });
    });

    describe('deep_sort_objects_by_group_segments', () => {
        it('should_return_empty_array_for_empty_input', () => {
            expect(SegmentComparator.deepSortObjectsByGroupSegments([], () => [])).toEqual([]);
        });

        it('should_return_single_element_array_unchanged', () => {
            const items = [{segs: [{level: 1, value: 'a'}] as TGroupSegments}];
            const result = SegmentComparator.deepSortObjectsByGroupSegments(items, x => x.segs);
            expect(result).toEqual(items);
        });

        it('should_sort_by_segment_level_descending', () => {
            const items = [
                {id: 'low', segs: [{level: 1, value: 'a'}] as TGroupSegments},
                {id: 'high', segs: [{level: 3, value: 'a'}] as TGroupSegments},
            ];
            const result = SegmentComparator.deepSortObjectsByGroupSegments(items, x => x.segs);
            expect(result[0]?.id).toBe('high');
            expect(result[1]?.id).toBe('low');
        });

        it('should_sort_by_segment_value_ascending_when_levels_equal', () => {
            const items = [
                {id: 'b', segs: [{level: 1, value: 'b'}] as TGroupSegments},
                {id: 'a', segs: [{level: 1, value: 'a'}] as TGroupSegments},
            ];
            const result = SegmentComparator.deepSortObjectsByGroupSegments(items, x => x.segs);
            expect(result[0]?.id).toBe('a');
            expect(result[1]?.id).toBe('b');
        });

        it('should_place_items_with_segments_before_items_with_empty_segments', () => {
            const items = [
                {id: 'empty', segs: [] as TGroupSegments},
                {id: 'filled', segs: [{level: 1, value: 'a'}] as TGroupSegments},
            ];
            const result = SegmentComparator.deepSortObjectsByGroupSegments(items, x => x.segs);
            expect(result[0]?.id).toBe('filled');
            expect(result[1]?.id).toBe('empty');
        });

        it('should_handle_multi_group_segments', () => {
            const items = [
                {
                    id: 'second',
                    segs: [
                        [{level: 1, value: 'a'}],
                        [{level: 1, value: 'b'}],
                    ] as TGroupSegments[],
                },
                {
                    id: 'first',
                    segs: [
                        [{level: 1, value: 'a'}],
                        [{level: 1, value: 'a'}],
                    ] as TGroupSegments[],
                },
            ];
            const result = SegmentComparator.deepSortObjectsByGroupSegments(
                items,
                x => x.segs as TGroupSegments[],
            );
            expect(result[0]?.id).toBe('first');
            expect(result[1]?.id).toBe('second');
        });
    });
});
