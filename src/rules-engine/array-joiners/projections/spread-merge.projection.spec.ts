/* eslint-disable @typescript-eslint/consistent-type-definitions -- ArrayJoiner generics need index-signature-compatible types (type aliases, not interfaces) */
import {SpreadMergeProjection} from './spread-merge.projection';

type TLeft = { id: number; name: string };
type TRight = { id: number; value: string };

describe('SpreadMergeProjection', () => {
    const projection = new SpreadMergeProjection<TLeft, TRight>();

    describe('merge', () => {
        it('should_spread_both_left_and_right_into_single_object', () => {
            const result = projection.merge({id: 1, name: 'a'}, {id: 1, value: 'x'});

            expect(result).toEqual({id: 1, name: 'a', value: 'x'});
        });

        it('should_let_right_keys_override_left_keys_on_conflict', () => {
            const result = projection.merge({id: 1, name: 'a'}, {id: 99, value: 'x'});

            expect(result.id).toBe(99);
        });
    });

    describe('leftOnly', () => {
        it('should_return_shallow_copy_of_left', () => {
            const left: TLeft = {id: 1, name: 'a'};
            const result = projection.leftOnly(left);

            expect(result).toEqual({id: 1, name: 'a'});
            expect(result).not.toBe(left);
        });
    });

    describe('rightOnly', () => {
        it('should_return_shallow_copy_of_right', () => {
            const right: TRight = {id: 2, value: 'y'};
            const result = projection.rightOnly(right);

            expect(result).toEqual({id: 2, value: 'y'});
            expect(result).not.toBe(right);
        });
    });
});
