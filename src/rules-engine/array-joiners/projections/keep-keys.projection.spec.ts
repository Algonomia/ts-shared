/* eslint-disable @typescript-eslint/consistent-type-definitions -- ArrayJoiner generics need index-signature-compatible types (type aliases, not interfaces) */
import {KeepKeysProjection} from './keep-keys.projection';

type TLeft = { id: number; name: string };
type TRight = { id: number; value: string };

describe('KeepKeysProjection', () => {
    describe('merge', () => {
        it('should_keep_only_specified_keys_from_both_sides', () => {
            const projection = new KeepKeysProjection<TLeft, TRight>(['name'], ['value']);

            const result = projection.merge({id: 1, name: 'a'}, {id: 1, value: 'x'});

            expect(result).toEqual({name: 'a', value: 'x'});
        });

        it('should_exclude_keys_not_in_keep_lists', () => {
            const projection = new KeepKeysProjection<TLeft, TRight>(['name'], ['value']);

            const result = projection.merge({id: 1, name: 'a'}, {id: 1, value: 'x'});

            expect(result).not.toHaveProperty('id');
        });
    });

    describe('leftOnly', () => {
        it('should_keep_only_specified_left_keys', () => {
            const projection = new KeepKeysProjection<TLeft, TRight>(['name'], ['value']);

            const result = projection.leftOnly({id: 1, name: 'a'});

            expect(result).toEqual({name: 'a'});
        });

        it('should_use_left_default_when_key_value_is_nullish', () => {
            type TLeftOpt = { id: number; name: string | undefined };
            const projection = new KeepKeysProjection<TLeftOpt, TRight>(['name'], ['value'], 'N/A');

            const result = projection.leftOnly({id: 1, name: undefined});

            expect(result).toEqual({name: 'N/A'});
        });
    });

    describe('rightOnly', () => {
        it('should_keep_only_specified_right_keys', () => {
            const projection = new KeepKeysProjection<TLeft, TRight>(['name'], ['value']);

            const result = projection.rightOnly({id: 2, value: 'y'});

            expect(result).toEqual({value: 'y'});
        });

        it('should_use_right_default_when_key_value_is_nullish', () => {
            type TRightOpt = { id: number; value: string | undefined };
            const projection = new KeepKeysProjection<TLeft, TRightOpt>(['name'], ['value'], undefined, 'MISSING');

            const result = projection.rightOnly({id: 2, value: undefined});

            expect(result).toEqual({value: 'MISSING'});
        });
    });
});
