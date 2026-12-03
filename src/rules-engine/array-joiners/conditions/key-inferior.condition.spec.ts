/* eslint-disable @typescript-eslint/consistent-type-definitions -- ArrayJoiner generics need index-signature-compatible types (type aliases, not interfaces) */
import {KeyInferiorCondition} from './key-inferior.condition';

type TLeftNum = { score: number };
type TRightNum = { threshold: number; label: string };

const THRESHOLDS: TRightNum[] = [
    {threshold: 10, label: 'low'},
    {threshold: 20, label: 'mid'},
    {threshold: 30, label: 'high'},
];

describe('KeyInferiorCondition', () => {
    describe('findMatches', () => {
        it('should_return_right_rows_with_key_strictly_greater_than_left_key', () => {
            const condition = new KeyInferiorCondition<TLeftNum, TRightNum>('score', 'threshold');
            condition.preprocessFindMatch(THRESHOLDS);

            const matches = condition.findMatches({score: 10});

            expect(matches).toEqual([
                {threshold: 20, label: 'mid'},
                {threshold: 30, label: 'high'},
            ]);
        });

        it('should_return_all_rows_when_left_key_is_below_all_right_keys', () => {
            const condition = new KeyInferiorCondition<TLeftNum, TRightNum>('score', 'threshold');
            condition.preprocessFindMatch(THRESHOLDS);

            const matches = condition.findMatches({score: 0});

            expect(matches).toEqual([
                {threshold: 10, label: 'low'},
                {threshold: 20, label: 'mid'},
                {threshold: 30, label: 'high'},
            ]);
        });

        it('should_return_empty_array_when_left_key_is_above_all_right_keys', () => {
            const condition = new KeyInferiorCondition<TLeftNum, TRightNum>('score', 'threshold');
            condition.preprocessFindMatch(THRESHOLDS);

            const matches = condition.findMatches({score: 100});

            expect(matches).toEqual([]);
        });

        it('should_return_empty_array_when_right_is_empty', () => {
            const condition = new KeyInferiorCondition<TLeftNum, TRightNum>('score', 'threshold');
            condition.preprocessFindMatch([]);

            const matches = condition.findMatches({score: 5});

            expect(matches).toEqual([]);
        });

        it('should_sort_right_rows_regardless_of_input_order', () => {
            const condition = new KeyInferiorCondition<TLeftNum, TRightNum>('score', 'threshold');
            const unsorted: TRightNum[] = [
                {threshold: 30, label: 'high'},
                {threshold: 10, label: 'low'},
                {threshold: 20, label: 'mid'},
            ];
            condition.preprocessFindMatch(unsorted);

            const matches = condition.findMatches({score: 15});

            expect(matches).toEqual([
                {threshold: 20, label: 'mid'},
                {threshold: 30, label: 'high'},
            ]);
        });
    });

    describe('findFirstMatch', () => {
        it('should_return_first_right_row_with_key_strictly_greater_than_left_key', () => {
            const condition = new KeyInferiorCondition<TLeftNum, TRightNum>('score', 'threshold');
            condition.preprocessFindMatch(THRESHOLDS);

            const match = condition.findFirstMatch({score: 10});

            expect(match).toEqual({threshold: 20, label: 'mid'});
        });

        it('should_return_smallest_right_row_when_left_key_is_below_all', () => {
            const condition = new KeyInferiorCondition<TLeftNum, TRightNum>('score', 'threshold');
            condition.preprocessFindMatch(THRESHOLDS);

            const match = condition.findFirstMatch({score: 0});

            expect(match).toEqual({threshold: 10, label: 'low'});
        });

        it('should_return_undefined_when_left_key_is_above_all_right_keys', () => {
            const condition = new KeyInferiorCondition<TLeftNum, TRightNum>('score', 'threshold');
            condition.preprocessFindMatch(THRESHOLDS);

            const match = condition.findFirstMatch({score: 100});

            expect(match).toBeUndefined();
        });

        it('should_return_undefined_when_right_is_empty', () => {
            const condition = new KeyInferiorCondition<TLeftNum, TRightNum>('score', 'threshold');
            condition.preprocessFindMatch([]);

            const match = condition.findFirstMatch({score: 5});

            expect(match).toBeUndefined();
        });
    });
});
