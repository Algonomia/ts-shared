import type { TAnyNumber, TNumber} from './values';
import {ComplexNumberUtils} from './values';

describe('ComplexNumberUtils', () => {
    describe('mergeOriginalUnits', () => {
        it('should_return_sorted_unique_lower_case_units', () => {
            const numbers: TNumber[] = [
                {value: 1, original_units: ['USD']},
                {value: 2, original_units: ['jpy', 'usd']}
            ];
            expect(ComplexNumberUtils.mergeOriginalUnits(numbers)).toEqual(['jpy', 'usd']);
        });

        it('should_ignore_plain_numbers_undefined_and_numbers_without_units', () => {
            expect(ComplexNumberUtils.mergeOriginalUnits([3, undefined, {value: 1}])).toEqual([]);
        });
    });

    describe('simplify', () => {
        it('should_return_number_as_is', () => {
            expect(ComplexNumberUtils.simplify(42)).toBe(42);
        });

        it('should_extract_value_from_single_empty_key_object', () => {
            expect(ComplexNumberUtils.simplify({'': 10})).toBe(10);
        });

        it('should_return_object_as_is_when_it_has_non_empty_keys', () => {
            const obj = {eur: 1, usd: 2};
            expect(ComplexNumberUtils.simplify(obj)).toBe(obj);
        });

        it('should_return_object_as_is_when_it_has_multiple_keys_including_empty', () => {
            const obj = {'': 10, eur: 5};
            expect(ComplexNumberUtils.simplify(obj)).toBe(obj);
        });

        it('should_return_zero_as_is', () => {
            expect(ComplexNumberUtils.simplify(0)).toBe(0);
        });
    });

    describe('isSimplified', () => {
        it('should_return_true_for_number', () => {
            expect(ComplexNumberUtils.isSimplified(42)).toBe(true);
        });

        it('should_return_true_for_zero', () => {
            expect(ComplexNumberUtils.isSimplified(0)).toBe(true);
        });

        it('should_return_true_for_null', () => {
            expect(ComplexNumberUtils.isSimplified(null as unknown as TAnyNumber)).toBe(true);
        });

        it('should_return_true_for_undefined', () => {
            expect(ComplexNumberUtils.isSimplified(undefined as unknown as TAnyNumber)).toBe(true);
        });

        it('should_return_false_for_object', () => {
            expect(ComplexNumberUtils.isSimplified({eur: 1})).toBe(false);
        });

        it('should_return_false_for_empty_key_object', () => {
            expect(ComplexNumberUtils.isSimplified({'': 5})).toBe(false);
        });
    });

    describe('isZero', () => {
        it('should_return_true_for_numeric_zero', () => {
            expect(ComplexNumberUtils.isZero(0)).toBe(true);
        });

        it('should_return_false_for_non_zero_number', () => {
            expect(ComplexNumberUtils.isZero(5)).toBe(false);
        });

        it('should_return_true_for_object_with_all_zero_values', () => {
            expect(ComplexNumberUtils.isZero({eur: 0, usd: 0})).toBe(true);
        });

        it('should_return_false_for_object_with_any_non_zero_value', () => {
            expect(ComplexNumberUtils.isZero({eur: 0, usd: 1})).toBe(false);
        });

        it('should_return_true_for_empty_object', () => {
            expect(ComplexNumberUtils.isZero({})).toBe(true);
        });

        it('should_return_false_for_negative_number', () => {
            expect(ComplexNumberUtils.isZero(-1)).toBe(false);
        });
    });

    describe('isNonValid', () => {
        it('should_return_true_for_null', () => {
            expect(ComplexNumberUtils.isNonValid(null as unknown as TAnyNumber)).toBe(true);
        });

        it('should_return_true_for_undefined', () => {
            expect(ComplexNumberUtils.isNonValid(undefined as unknown as TAnyNumber)).toBe(true);
        });

        it('should_return_true_for_NaN', () => {
            expect(ComplexNumberUtils.isNonValid(NaN)).toBe(true);
        });

        it('should_return_true_for_Infinity', () => {
            expect(ComplexNumberUtils.isNonValid(Infinity)).toBe(true);
        });

        it('should_return_false_for_valid_number', () => {
            expect(ComplexNumberUtils.isNonValid(42)).toBe(false);
        });

        it('should_return_false_for_zero', () => {
            expect(ComplexNumberUtils.isNonValid(0)).toBe(false);
        });

        it('should_return_true_for_object_with_all_non_finite_values', () => {
            expect(ComplexNumberUtils.isNonValid({a: NaN, b: Infinity})).toBe(true);
        });

        it('should_return_false_for_object_with_at_least_one_finite_value', () => {
            expect(ComplexNumberUtils.isNonValid({a: NaN, b: 5})).toBe(false);
        });

        it('should_return_true_for_empty_object', () => {
            expect(ComplexNumberUtils.isNonValid({})).toBe(true);
        });
    });

    describe('assembleNumbers', () => {
        it('should_return_empty_map_for_empty_array', () => {
            const result = ComplexNumberUtils.assembleNumbers([]);
            expect(result.size).toBe(0);
        });

        it('should_return_empty_map_for_no_arguments', () => {
            const result = ComplexNumberUtils.assembleNumbers();
            expect(result.size).toBe(0);
        });

        it('should_group_simple_numbers_under_empty_key', () => {
            const numbers: TNumber[] = [1, 2, 3];
            const result = ComplexNumberUtils.assembleNumbers(numbers);
            expect(result.get('')).toEqual([1, 2, 3]);
        });

        it('should_group_complex_numbers_with_simple_values_under_empty_key', () => {
            const numbers: TNumber[] = [
                {value: 10},
                {value: 20}
            ];
            const result = ComplexNumberUtils.assembleNumbers(numbers);
            expect(result.get('')).toEqual([10, 20]);
        });

        it('should_group_by_keys_from_json_values', () => {
            const numbers: TNumber[] = [
                {value: {eur: 1, usd: 2}},
                {value: {eur: 3, usd: 4}}
            ];
            const result = ComplexNumberUtils.assembleNumbers(numbers);
            expect(result.get('eur')).toEqual([1, 3]);
            expect(result.get('usd')).toEqual([2, 4]);
        });

        it('should_spread_simple_number_across_all_keys', () => {
            const numbers: TNumber[] = [
                {value: {eur: 1, usd: 2}},
                5
            ];
            const result = ComplexNumberUtils.assembleNumbers(numbers);
            expect(result.get('eur')).toEqual([1, 5]);
            expect(result.get('usd')).toEqual([2, 5]);
        });

        it('should_spread_complex_number_with_simple_value_across_all_keys', () => {
            const numbers: TNumber[] = [
                {value: {eur: 1, usd: 2}},
                {value: 10}
            ];
            const result = ComplexNumberUtils.assembleNumbers(numbers);
            expect(result.get('eur')).toEqual([1, 10]);
            expect(result.get('usd')).toEqual([2, 10]);
        });

        it('should_spread_undefined_across_all_keys', () => {
            const numbers: TNumber[] = [
                {value: {eur: 1, usd: 2}},
                undefined
            ];
            const result = ComplexNumberUtils.assembleNumbers(numbers);
            expect(result.get('eur')).toEqual([1, undefined]);
            expect(result.get('usd')).toEqual([2, undefined]);
        });

        it('should_filter_out_keys_with_fewer_entries_than_max', () => {
            const numbers: TNumber[] = [
                {value: {eur: 1, usd: 2}},
                {value: {eur: 3, gbp: 4}}
            ];
            const result = ComplexNumberUtils.assembleNumbers(numbers);
            expect(result.has('eur')).toBe(true);
            expect(result.get('eur')).toEqual([1, 3]);
            expect(result.has('usd')).toBe(false);
            expect(result.has('gbp')).toBe(false);
        });

        it('should_handle_complex_number_with_null_value_as_undefined_spread', () => {
            const numbers: TNumber[] = [
                {value: {eur: 1}},
                {value: null as unknown as number}
            ];
            const result = ComplexNumberUtils.assembleNumbers(numbers);
            expect(result.get('eur')).toEqual([1, undefined]);
        });
    });
});
