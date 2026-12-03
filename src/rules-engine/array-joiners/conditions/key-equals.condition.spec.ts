/* eslint-disable @typescript-eslint/consistent-type-definitions -- ArrayJoiner generics need index-signature-compatible types (type aliases, not interfaces) */
import {KeyEqualsCondition} from './key-equals.condition';

type TLeft = { id: number; name: string };
type TRight = { id: number; value: string };

const RIGHT: TRight[] = [
    {id: 1, value: 'x'},
    {id: 2, value: 'y'},
];

const RIGHT_DUPLICATES: TRight[] = [
    {id: 1, value: 'x'},
    {id: 1, value: 'z'},
    {id: 2, value: 'y'},
];

describe('KeyEqualsCondition', () => {
    describe('findMatches', () => {
        it('should_return_all_right_rows_with_matching_key', () => {
            const condition = new KeyEqualsCondition<TLeft, TRight>('id', 'id');
            condition.preprocessFindMatch(RIGHT_DUPLICATES);

            const matches = condition.findMatches({id: 1, name: 'a'});

            expect(matches).toEqual([
                {id: 1, value: 'x'},
                {id: 1, value: 'z'},
            ]);
        });

        it('should_return_empty_array_when_no_key_matches', () => {
            const condition = new KeyEqualsCondition<TLeft, TRight>('id', 'id');
            condition.preprocessFindMatch(RIGHT);

            const matches = condition.findMatches({id: 99, name: 'z'});

            expect(matches).toEqual([]);
        });

        it('should_return_empty_array_when_right_is_empty', () => {
            const condition = new KeyEqualsCondition<TLeft, TRight>('id', 'id');
            condition.preprocessFindMatch([]);

            const matches = condition.findMatches({id: 1, name: 'a'});

            expect(matches).toEqual([]);
        });

        it('should_match_on_different_key_names', () => {
            type TRightAlt = { foreignId: number; value: string };
            const condition = new KeyEqualsCondition<TLeft, TRightAlt>('id', 'foreignId');
            condition.preprocessFindMatch([{foreignId: 2, value: 'y'}]);

            const matches = condition.findMatches({id: 2, name: 'b'});

            expect(matches).toEqual([{foreignId: 2, value: 'y'}]);
        });
    });

    describe('findFirstMatch', () => {
        it('should_return_first_matching_right_row', () => {
            const condition = new KeyEqualsCondition<TLeft, TRight>('id', 'id');
            condition.preprocessFindMatch(RIGHT_DUPLICATES);

            const match = condition.findFirstMatch({id: 1, name: 'a'});

            expect(match).toEqual({id: 1, value: 'x'});
        });

        it('should_return_undefined_when_no_match', () => {
            const condition = new KeyEqualsCondition<TLeft, TRight>('id', 'id');
            condition.preprocessFindMatch(RIGHT);

            const match = condition.findFirstMatch({id: 99, name: 'z'});

            expect(match).toBeUndefined();
        });

        it('should_return_undefined_when_right_is_empty', () => {
            const condition = new KeyEqualsCondition<TLeft, TRight>('id', 'id');
            condition.preprocessFindMatch([]);

            const match = condition.findFirstMatch({id: 1, name: 'a'});

            expect(match).toBeUndefined();
        });
    });
});
