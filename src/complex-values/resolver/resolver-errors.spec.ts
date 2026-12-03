/* eslint-disable @typescript-eslint/no-explicit-any */
import {resolve} from './resolver';
import type {IResolverInput} from './resolver.interface';
import { EResolverErrorCode, ResolverError} from './resolver.interface';

function _resolveWith(expression: any, extras: Partial<IResolverInput> = {}): any {
    return resolve({
        expression,
        dataset: extras.dataset ?? [],
        conversion_table: extras.conversion_table ?? [],
        context: extras.context ?? {},
        ...extras,
    });
}

function _expectResolverError(fn: () => any, code: EResolverErrorCode): void {
    try {
        fn();
        expect.fail('Expected ResolverError to be thrown');
    } catch (err) {
        expect(err).toBeInstanceOf(ResolverError);
        expect((err as ResolverError).code).toBe(code);
    }
}

describe('Resolver — Error cases', () => {
    describe('UNKNOWN_OPERATOR', () => {
        it('should_throw_on_unknown_operator_id', () => {
            _expectResolverError(
                () => _resolveWith({type: 'operation', operator_id: 'FAKE_OP', args: []}),
                EResolverErrorCode.UNKNOWN_OPERATOR
            );
        });
    });

    describe('TAG_NOT_FOUND', () => {
        it('should_throw_when_tag_code_absent_from_dataset', () => {
            _expectResolverError(
                () => _resolveWith(
                    {type: 'tag', expected_type: 'numeric', value: 'missing_tag'},
                    {
                        dataset: [{years_ago: 0, segments: [{id: 't', level: 1, value: 'a'}], salary: 100}],
                        context: {evaluation_level: 't', current_segment_value: 'a'},
                    }
                ),
                EResolverErrorCode.TAG_NOT_FOUND
            );
        });
    });

    describe('DIVISION_BY_ZERO', () => {
        it('should_throw_on_division_by_zero', () => {
            _expectResolverError(
                () => _resolveWith({
                    type: 'operation', operator_id: '/',
                    args: [
                        {type: 'constant', expected_type: 'numeric', value: 10},
                        {type: 'constant', expected_type: 'numeric', value: 0},
                    ],
                }),
                EResolverErrorCode.DIVISION_BY_ZERO
            );
        });

        it('should_throw_on_modulo_by_zero', () => {
            _expectResolverError(
                () => _resolveWith({
                    type: 'operation', operator_id: '%',
                    args: [
                        {type: 'constant', expected_type: 'numeric', value: 10},
                        {type: 'constant', expected_type: 'numeric', value: 0},
                    ],
                }),
                EResolverErrorCode.DIVISION_BY_ZERO
            );
        });

        it('should_throw_on_inverse_of_zero', () => {
            _expectResolverError(
                () => _resolveWith({
                    type: 'operation', operator_id: 'inv',
                    args: [{type: 'constant', expected_type: 'numeric', value: 0}],
                }),
                EResolverErrorCode.DIVISION_BY_ZERO
            );
        });
    });

    describe('MISSING_RATE', () => {
        it('should_throw_when_conversion_rate_absent', () => {
            _expectResolverError(
                () => _resolveWith(
                    {type: 'constant', expected_type: 'numeric', value: 100, unit: 'USD', dimension: 'money'},
                    {conversion_table: []}
                ),
                EResolverErrorCode.MISSING_RATE
            );
        });

        it('should_throw_when_rate_exists_but_wrong_conversion_type', () => {
            _expectResolverError(
                () => _resolveWith(
                    {type: 'constant', expected_type: 'numeric', value: 100, unit: 'USD', dimension: 'money'},
                    {conversion_table: [{from_currency: 'USD', years_ago: 0, conversion_type: 'spot_end', rate: 0.9}]}
                ),
                EResolverErrorCode.MISSING_RATE
            );
        });
    });

    describe('TYPE_MISMATCH', () => {
        it('should_throw_on_modulo_with_complex_number', () => {
            _expectResolverError(
                () => _resolveWith({
                    type: 'operation', operator_id: '%',
                    args: [
                        {type: 'constant', expected_type: 'numeric', value: 100, unit: 'EUR', dimension: 'money'},
                        {type: 'constant', expected_type: 'numeric', value: 3},
                    ],
                }, {conversion_table: [{from_currency: 'EUR', years_ago: 0, conversion_type: 'accrued', rate: 1.0}]}),
                EResolverErrorCode.TYPE_MISMATCH
            );
        });
    });
});
