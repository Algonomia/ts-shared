/* eslint-disable @typescript-eslint/consistent-type-definitions -- ArrayJoiner generics need index-signature-compatible types (type aliases, not interfaces) */
import {ArrayJoiner} from './array-joiner';
import {KeyEqualsCondition} from './conditions/key-equals.condition';
import {SpreadMergeProjection} from './projections/spread-merge.projection';
import {KeepKeysProjection} from './projections/keep-keys.projection';

type TLeft = { id: number; name: string };
type TRight = { id: number; value: string };

const LEFT: TLeft[] = [
    {id: 1, name: 'a'},
    {id: 2, name: 'b'},
    {id: 3, name: 'c'},
];

const RIGHT: TRight[] = [
    {id: 1, value: 'x'},
    {id: 2, value: 'y'},
];

const RIGHT_DUPLICATES: TRight[] = [
    {id: 1, value: 'x'},
    {id: 1, value: 'z'},
    {id: 2, value: 'y'},
];

describe('ArrayJoiner', () => {
    const _buildJoiner = () => new ArrayJoiner<TLeft, TRight>(
        new KeyEqualsCondition<TLeft, TRight>('id', 'id'),
        new SpreadMergeProjection<TLeft, TRight>(),
    );

    describe('innerJoin', () => {
        it('should_return_only_matching_rows', () => {
            const joiner = _buildJoiner();
            const result = joiner.innerJoin(LEFT, RIGHT);
            expect(result).toEqual([
                {id: 1, name: 'a', value: 'x'},
                {id: 2, name: 'b', value: 'y'},
            ]);
        });

        it('should_return_multiple_rows_when_right_has_duplicates', () => {
            const joiner = _buildJoiner();
            const result = joiner.innerJoin(LEFT, RIGHT_DUPLICATES);
            expect(result).toEqual([
                {id: 1, name: 'a', value: 'x'},
                {id: 1, name: 'a', value: 'z'},
                {id: 2, name: 'b', value: 'y'},
            ]);
        });

        it('should_return_empty_array_when_no_matches', () => {
            const joiner = _buildJoiner();
            const result = joiner.innerJoin([{id: 99, name: 'z'}], RIGHT);
            expect(result).toEqual([]);
        });

        it('should_return_empty_array_when_left_is_empty', () => {
            const joiner = _buildJoiner();
            expect(joiner.innerJoin([], RIGHT)).toEqual([]);
        });

        it('should_return_empty_array_when_right_is_empty', () => {
            const joiner = _buildJoiner();
            expect(joiner.innerJoin(LEFT, [])).toEqual([]);
        });

        it('should_return_empty_array_when_both_are_empty', () => {
            const joiner = _buildJoiner();
            expect(joiner.innerJoin([], [])).toEqual([]);
        });
    });

    describe('innerJoinFirst', () => {
        it('should_return_only_first_match_per_left_row', () => {
            const joiner = _buildJoiner();
            const result = joiner.innerJoinFirst(LEFT, RIGHT_DUPLICATES);
            expect(result).toEqual([
                {id: 1, name: 'a', value: 'x'},
                {id: 2, name: 'b', value: 'y'},
            ]);
        });

        it('should_skip_left_rows_with_no_match', () => {
            const joiner = _buildJoiner();
            const result = joiner.innerJoinFirst(LEFT, RIGHT);
            expect(result).not.toContainEqual(expect.objectContaining({name: 'c'}));
        });

        it('should_return_empty_array_when_no_matches', () => {
            const joiner = _buildJoiner();
            expect(joiner.innerJoinFirst([{id: 99, name: 'z'}], RIGHT)).toEqual([]);
        });

        it('should_return_empty_array_when_left_is_empty', () => {
            const joiner = _buildJoiner();
            expect(joiner.innerJoinFirst([], RIGHT)).toEqual([]);
        });

        it('should_return_empty_array_when_right_is_empty', () => {
            const joiner = _buildJoiner();
            expect(joiner.innerJoinFirst(LEFT, [])).toEqual([]);
        });
    });

    describe('leftJoin', () => {
        it('should_return_all_left_rows_with_matches_merged', () => {
            const joiner = _buildJoiner();
            const result = joiner.leftJoin(LEFT, RIGHT);
            expect(result).toEqual([
                {id: 1, name: 'a', value: 'x'},
                {id: 2, name: 'b', value: 'y'},
                {id: 3, name: 'c'},
            ]);
        });

        it('should_expand_duplicates_on_right_side', () => {
            const joiner = _buildJoiner();
            const result = joiner.leftJoin(LEFT, RIGHT_DUPLICATES);
            expect(result).toEqual([
                {id: 1, name: 'a', value: 'x'},
                {id: 1, name: 'a', value: 'z'},
                {id: 2, name: 'b', value: 'y'},
                {id: 3, name: 'c'},
            ]);
        });

        it('should_return_left_only_rows_when_right_is_empty', () => {
            const joiner = _buildJoiner();
            const result = joiner.leftJoin(LEFT, []);
            expect(result).toEqual([
                {id: 1, name: 'a'},
                {id: 2, name: 'b'},
                {id: 3, name: 'c'},
            ]);
        });

        it('should_return_empty_array_when_left_is_empty', () => {
            const joiner = _buildJoiner();
            expect(joiner.leftJoin([], RIGHT)).toEqual([]);
        });

        it('should_return_empty_array_when_both_are_empty', () => {
            const joiner = _buildJoiner();
            expect(joiner.leftJoin([], [])).toEqual([]);
        });

        it('should_return_all_left_when_no_right_matches', () => {
            const joiner = _buildJoiner();
            const result = joiner.leftJoin(LEFT, [{id: 99, value: 'none'}]);
            expect(result).toEqual([
                {id: 1, name: 'a'},
                {id: 2, name: 'b'},
                {id: 3, name: 'c'},
            ]);
        });
    });

    describe('rightJoin', () => {
        it('should_return_all_right_rows_with_matches_merged', () => {
            const joiner = _buildJoiner();
            const result = joiner.rightJoin(LEFT, RIGHT);
            expect(result).toEqual([
                {id: 1, name: 'a', value: 'x'},
                {id: 2, name: 'b', value: 'y'},
            ]);
        });

        it('should_include_unmatched_right_rows_as_right_only', () => {
            const joiner = _buildJoiner();
            const result = joiner.rightJoin([{id: 1, name: 'a'}], RIGHT);
            expect(result).toEqual([
                {id: 1, name: 'a', value: 'x'},
                {id: 2, value: 'y'},
            ]);
        });

        it('should_return_right_only_rows_when_left_is_empty', () => {
            const joiner = _buildJoiner();
            const result = joiner.rightJoin([], RIGHT);
            expect(result).toEqual([
                {id: 1, value: 'x'},
                {id: 2, value: 'y'},
            ]);
        });

        it('should_return_empty_array_when_right_is_empty', () => {
            const joiner = _buildJoiner();
            expect(joiner.rightJoin(LEFT, [])).toEqual([]);
        });

        it('should_return_empty_array_when_both_are_empty', () => {
            const joiner = _buildJoiner();
            expect(joiner.rightJoin([], [])).toEqual([]);
        });

        it('should_include_duplicate_right_matches', () => {
            const joiner = _buildJoiner();
            const result = joiner.rightJoin(LEFT, RIGHT_DUPLICATES);
            expect(result).toEqual([
                {id: 1, name: 'a', value: 'x'},
                {id: 1, name: 'a', value: 'z'},
                {id: 2, name: 'b', value: 'y'},
            ]);
        });
    });

    describe('fullJoin', () => {
        it('should_return_all_left_and_all_right_rows', () => {
            const joiner = _buildJoiner();
            const result = joiner.fullJoin(LEFT, RIGHT);
            expect(result).toEqual([
                {id: 1, name: 'a', value: 'x'},
                {id: 2, name: 'b', value: 'y'},
                {id: 3, name: 'c'},
            ]);
        });

        it('should_include_unmatched_right_rows', () => {
            const joiner = _buildJoiner();
            const result = joiner.fullJoin([{id: 1, name: 'a'}], RIGHT);
            expect(result).toEqual([
                {id: 1, name: 'a', value: 'x'},
                {id: 2, value: 'y'},
            ]);
        });

        it('should_include_unmatched_left_rows', () => {
            const joiner = _buildJoiner();
            const result = joiner.fullJoin(LEFT, [{id: 99, value: 'none'}]);
            expect(result).toEqual([
                {id: 1, name: 'a'},
                {id: 2, name: 'b'},
                {id: 3, name: 'c'},
                {id: 99, value: 'none'},
            ]);
        });

        it('should_return_left_only_when_right_is_empty', () => {
            const joiner = _buildJoiner();
            const result = joiner.fullJoin(LEFT, []);
            expect(result).toEqual([
                {id: 1, name: 'a'},
                {id: 2, name: 'b'},
                {id: 3, name: 'c'},
            ]);
        });

        it('should_return_right_only_when_left_is_empty', () => {
            const joiner = _buildJoiner();
            const result = joiner.fullJoin([], RIGHT);
            expect(result).toEqual([
                {id: 1, value: 'x'},
                {id: 2, value: 'y'},
            ]);
        });

        it('should_return_empty_array_when_both_are_empty', () => {
            const joiner = _buildJoiner();
            expect(joiner.fullJoin([], [])).toEqual([]);
        });

        it('should_expand_duplicate_right_matches_and_include_unmatched', () => {
            const joiner = _buildJoiner();
            const result = joiner.fullJoin(LEFT, RIGHT_DUPLICATES);
            expect(result).toEqual([
                {id: 1, name: 'a', value: 'x'},
                {id: 1, name: 'a', value: 'z'},
                {id: 2, name: 'b', value: 'y'},
                {id: 3, name: 'c'},
            ]);
        });

        it('should_handle_all_rows_matching', () => {
            const joiner = _buildJoiner();
            const left: TLeft[] = [{id: 1, name: 'a'}, {id: 2, name: 'b'}];
            const right: TRight[] = [{id: 1, value: 'x'}, {id: 2, value: 'y'}];
            const result = joiner.fullJoin(left, right);
            expect(result).toEqual([
                {id: 1, name: 'a', value: 'x'},
                {id: 2, name: 'b', value: 'y'},
            ]);
        });
    });

    describe('default projection', () => {
        it('should_use_SpreadMergeProjection_when_no_projection_is_provided', () => {
            const joiner = new ArrayJoiner<TLeft, TRight>(
                new KeyEqualsCondition<TLeft, TRight>('id', 'id'),
            );
            const result = joiner.innerJoin(
                [{id: 1, name: 'a'}],
                [{id: 1, value: 'x'}],
            );
            expect(result).toEqual([{id: 1, name: 'a', value: 'x'}]);
        });
    });

    describe('with KeepKeysProjection', () => {
        it('should_project_only_kept_keys_on_innerJoin', () => {
            const joiner = new ArrayJoiner<TLeft, TRight, Record<string, unknown>>(
                new KeyEqualsCondition<TLeft, TRight>('id', 'id'),
                new KeepKeysProjection<TLeft, TRight>(['name'], ['value']),
            );
            const result = joiner.innerJoin(LEFT, RIGHT);
            expect(result).toEqual([
                {name: 'a', value: 'x'},
                {name: 'b', value: 'y'},
            ]);
        });

        it('should_project_only_left_keys_for_unmatched_left_rows_in_leftJoin', () => {
            const joiner = new ArrayJoiner<TLeft, TRight, Record<string, unknown>>(
                new KeyEqualsCondition<TLeft, TRight>('id', 'id'),
                new KeepKeysProjection<TLeft, TRight>(['name'], ['value']),
            );
            const result = joiner.leftJoin(LEFT, RIGHT);
            expect(result).toEqual([
                {name: 'a', value: 'x'},
                {name: 'b', value: 'y'},
                {name: 'c'},
            ]);
        });
    });
});
