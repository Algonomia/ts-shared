import type { IDimensionPower, TAnyDimension} from './dimensions';
import {DimensionUtils, EDimensionId} from './dimensions';

describe('DimensionUtils', () => {
    describe('isIDimensionPower', () => {
        it('should_return_true_for_valid_IDimensionPower_object', () => {
            const dim: IDimensionPower = {dimension_id: EDimensionId.Money, power: 2};
            expect(DimensionUtils.isIDimensionPower(dim)).toBe(true);
        });

        it('should_return_false_for_string_dimension', () => {
            expect(DimensionUtils.isIDimensionPower(EDimensionId.Money)).toBe(false);
        });

        it('should_return_false_for_array_dimension', () => {
            const dim: TAnyDimension = [EDimensionId.Money, EDimensionId.Fte];
            expect(DimensionUtils.isIDimensionPower(dim)).toBe(false);
        });

        it('should_return_false_for_object_without_dimension_id', () => {
            const dim = {power: 2} as unknown as TAnyDimension;
            expect(DimensionUtils.isIDimensionPower(dim)).toBe(false);
        });
    });

    describe('getAllDimensions', () => {
        it('should_return_an_array_of_dimensions', () => {
            const dims = DimensionUtils.getAllDimensions();
            expect(Array.isArray(dims)).toBe(true);
            expect(dims.length).toBeGreaterThan(0);
        });

        it('should_return_a_new_array_each_time', () => {
            const dims1 = DimensionUtils.getAllDimensions();
            const dims2 = DimensionUtils.getAllDimensions();
            expect(dims1).not.toBe(dims2);
            expect(dims1).toEqual(dims2);
        });

        it('should_include_none_money_fte_and_rate_dimensions', () => {
            const dims = DimensionUtils.getAllDimensions();
            const codes = dims.map(d => d.code);
            expect(codes).toContain(EDimensionId.None);
            expect(codes).toContain(EDimensionId.Money);
            expect(codes).toContain(EDimensionId.Fte);
            expect(codes).toContain(EDimensionId.Rate);
        });

        it('should_list_currencies_and_tax_units_as_money_units', () => {
            const money = DimensionUtils.getAllDimensions().find(d => d.code === EDimensionId.Money)!;
            const codes = money.unit_list.map(u => u.code);
            expect(codes).toContain('USD');
            expect(codes).toContain('TU_UIT');
        });
    });

    describe('isNone', () => {
        it('should_return_true_for_none_string', () => {
            expect(DimensionUtils.isNone(EDimensionId.None)).toBe(true);
        });

        it('should_return_false_for_non_none_string', () => {
            expect(DimensionUtils.isNone(EDimensionId.Money)).toBe(false);
        });

        it('should_return_true_for_IDimensionPower_with_none_dimension_id', () => {
            expect(DimensionUtils.isNone({dimension_id: EDimensionId.None, power: 1})).toBe(true);
        });

        it('should_return_false_for_IDimensionPower_with_non_none_dimension_id', () => {
            expect(DimensionUtils.isNone({dimension_id: EDimensionId.Money, power: 2})).toBe(false);
        });

        it('should_return_true_for_array_of_all_none_dimensions', () => {
            expect(DimensionUtils.isNone([EDimensionId.None, EDimensionId.None])).toBe(true);
        });

        it('should_return_false_for_array_with_at_least_one_non_none', () => {
            expect(DimensionUtils.isNone([EDimensionId.None, EDimensionId.Money])).toBe(false);
        });

        it('should_return_true_for_empty_array', () => {
            expect(DimensionUtils.isNone([])).toBe(true);
        });

        it('should_return_true_for_undefined', () => {
            expect(DimensionUtils.isNone(undefined as unknown as TAnyDimension)).toBe(true);
        });
    });

    describe('add', () => {
        it('should_return_none_for_empty_args', () => {
            expect(DimensionUtils.add()).toBe(EDimensionId.None);
        });

        it('should_return_the_dimension_when_single_arg', () => {
            expect(DimensionUtils.add(EDimensionId.Money)).toBe(EDimensionId.Money);
        });

        it('should_return_the_dimension_when_all_same_string_dims', () => {
            expect(DimensionUtils.add(EDimensionId.Money, EDimensionId.Money)).toBe(EDimensionId.Money);
        });

        it('should_return_unknown_when_different_string_dims', () => {
            expect(DimensionUtils.add(EDimensionId.Money, EDimensionId.Fte)).toBe(EDimensionId.Unknown);
        });

        it('should_handle_IDimensionPower_with_same_signatures', () => {
            const dim: IDimensionPower = {dimension_id: EDimensionId.Money, power: 2};
            expect(DimensionUtils.add(dim, dim)).toEqual(dim);
        });

        it('should_return_unknown_for_IDimensionPower_with_different_powers', () => {
            const dim1: IDimensionPower = {dimension_id: EDimensionId.Money, power: 2};
            const dim2: IDimensionPower = {dimension_id: EDimensionId.Money, power: 3};
            expect(DimensionUtils.add(dim1, dim2)).toBe(EDimensionId.Unknown);
        });

        it('should_normalize_IDimensionPower_with_power_1_to_string', () => {
            const dim: IDimensionPower = {dimension_id: EDimensionId.Money, power: 1};
            expect(DimensionUtils.add(dim)).toBe(EDimensionId.Money);
        });

        it('should_normalize_IDimensionPower_with_power_0_to_none', () => {
            const dim: IDimensionPower = {dimension_id: EDimensionId.Money, power: 0};
            expect(DimensionUtils.add(dim)).toBe(EDimensionId.None);
        });
    });

    describe('inverse', () => {
        it('should_invert_string_dimension_to_power_minus_1', () => {
            const result = DimensionUtils.inverse(EDimensionId.Money);
            expect(result).toEqual({dimension_id: EDimensionId.Money, power: -1});
        });

        it('should_negate_power_of_IDimensionPower', () => {
            const dim: IDimensionPower = {dimension_id: EDimensionId.Money, power: 2};
            const result = DimensionUtils.inverse(dim);
            expect(result).toEqual({dimension_id: EDimensionId.Money, power: -2});
        });

        it('should_invert_IDimensionPower_with_power_minus_1_to_string', () => {
            const dim: IDimensionPower = {dimension_id: EDimensionId.Money, power: -1};
            const result = DimensionUtils.inverse(dim);
            expect(result).toBe(EDimensionId.Money);
        });

        it('should_return_none_for_none_string', () => {
            const result = DimensionUtils.inverse(EDimensionId.None);
            expect(DimensionUtils.isNone(result)).toBe(true);
        });

        it('should_invert_each_element_of_array_dimension', () => {
            const dim: TAnyDimension = [EDimensionId.Money, EDimensionId.Fte];
            const result = DimensionUtils.inverse(dim);
            expect(result).toEqual([
                {dimension_id: EDimensionId.Money, power: -1},
                {dimension_id: EDimensionId.Fte, power: -1}
            ]);
        });

        it('should_invert_array_with_IDimensionPower_elements', () => {
            const dim: TAnyDimension = [
                {dimension_id: EDimensionId.Money, power: 3}
            ];
            const result = DimensionUtils.inverse(dim);
            expect(result).toEqual({dimension_id: EDimensionId.Money, power: -3});
        });
    });

    describe('multiply', () => {
        it('should_return_none_for_empty_args', () => {
            expect(DimensionUtils.multiply()).toBe(EDimensionId.None);
        });

        it('should_return_normalized_dim_for_single_arg', () => {
            expect(DimensionUtils.multiply(EDimensionId.Money)).toBe(EDimensionId.Money);
        });

        it('should_sum_powers_of_same_dimension_id', () => {
            const result = DimensionUtils.multiply(EDimensionId.Money, EDimensionId.Money);
            expect(result).toEqual({dimension_id: EDimensionId.Money, power: 2});
        });

        it('should_produce_multi_dimension_for_different_ids', () => {
            const result = DimensionUtils.multiply(EDimensionId.Money, EDimensionId.Fte);
            expect(Array.isArray(result)).toBe(true);
            expect(result).toEqual(expect.arrayContaining([
                EDimensionId.Money,
                EDimensionId.Fte
            ]));
        });

        it('should_cancel_to_none_when_dimension_and_its_inverse_are_multiplied', () => {
            const result = DimensionUtils.multiply(
                EDimensionId.Money,
                {dimension_id: EDimensionId.Money, power: -1}
            );
            expect(result).toBe(EDimensionId.None);
        });

        it('should_skip_none_dimensions', () => {
            const result = DimensionUtils.multiply(EDimensionId.None, EDimensionId.Money);
            expect(result).toBe(EDimensionId.Money);
        });

        it('should_handle_IDimensionPower_inputs', () => {
            const dim1: IDimensionPower = {dimension_id: EDimensionId.Money, power: 2};
            const dim2: IDimensionPower = {dimension_id: EDimensionId.Money, power: 3};
            const result = DimensionUtils.multiply(dim1, dim2);
            expect(result).toEqual({dimension_id: EDimensionId.Money, power: 5});
        });

        it('should_handle_array_dimensions_in_multiply', () => {
            const multiDim: TAnyDimension = [EDimensionId.Money, EDimensionId.Fte];
            const result = DimensionUtils.multiply(multiDim, {dimension_id: EDimensionId.Fte, power: -1});
            expect(result).toBe(EDimensionId.Money);
        });
    });

    describe('isUnknown', () => {
        it('should_return_true_for_unknown', () => {
            expect(DimensionUtils.isUnknown(EDimensionId.Unknown)).toBe(true);
        });

        it('should_return_true_for_a_power_of_unknown', () => {
            expect(DimensionUtils.isUnknown({dimension_id: EDimensionId.Unknown, power: 2})).toBe(true);
        });

        it('should_return_true_when_a_composite_dimension_contains_unknown', () => {
            expect(DimensionUtils.isUnknown([EDimensionId.Money, EDimensionId.Unknown])).toBe(true);
        });

        it('should_return_false_for_known_dimensions', () => {
            expect(DimensionUtils.isUnknown(EDimensionId.Money)).toBe(false);
            expect(DimensionUtils.isUnknown(EDimensionId.None)).toBe(false);
        });
    });

    describe('isSame', () => {
        it('should_return_true_for_identical_simple_dimensions', () => {
            expect(DimensionUtils.isSame(EDimensionId.Money, EDimensionId.Money)).toBe(true);
        });

        it('should_return_true_for_a_simple_dimension_and_its_power_one', () => {
            expect(DimensionUtils.isSame(EDimensionId.Money, {dimension_id: EDimensionId.Money, power: 1})).toBe(true);
        });

        it('should_return_false_for_different_powers', () => {
            expect(DimensionUtils.isSame(EDimensionId.Money, {dimension_id: EDimensionId.Money, power: 2})).toBe(false);
        });

        it('should_return_true_for_composite_dimensions_in_any_order', () => {
            const a: TAnyDimension = [{dimension_id: EDimensionId.Money, power: 1}, {dimension_id: EDimensionId.Fte, power: -1}];
            const b: TAnyDimension = [{dimension_id: EDimensionId.Fte, power: -1}, {dimension_id: EDimensionId.Money, power: 1}];
            expect(DimensionUtils.isSame(a, b)).toBe(true);
        });

        it('should_return_false_for_different_dimensions', () => {
            expect(DimensionUtils.isSame(EDimensionId.Money, EDimensionId.Fte)).toBe(false);
            expect(DimensionUtils.isSame(EDimensionId.Money, EDimensionId.None)).toBe(false);
        });
    });
});
