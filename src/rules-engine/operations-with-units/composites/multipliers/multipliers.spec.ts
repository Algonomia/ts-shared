import type { TAnyMultiplier} from './multipliers.interface';
import {EMultiplierId, MultipliersUtils} from './multipliers.interface';

describe('MultipliersUtils', () => {
    describe('isNone', () => {
        it('should_return_true_for_none_enum', () => {
            expect(MultipliersUtils.isNone(EMultiplierId.None)).toBe(true);
        });

        it('should_return_true_for_numeric_1', () => {
            expect(MultipliersUtils.isNone(1)).toBe(true);
        });

        it('should_return_true_for_null', () => {
            expect(MultipliersUtils.isNone(null as unknown as TAnyMultiplier)).toBe(true);
        });

        it('should_return_true_for_undefined', () => {
            expect(MultipliersUtils.isNone(undefined as unknown as TAnyMultiplier)).toBe(true);
        });

        it('should_return_false_for_percent', () => {
            expect(MultipliersUtils.isNone(EMultiplierId.Percent)).toBe(false);
        });

        it('should_return_false_for_thousands', () => {
            expect(MultipliersUtils.isNone(EMultiplierId.Thousands)).toBe(false);
        });

        it('should_return_false_for_millions', () => {
            expect(MultipliersUtils.isNone(EMultiplierId.Millions)).toBe(false);
        });

        it('should_return_false_for_billions', () => {
            expect(MultipliersUtils.isNone(EMultiplierId.Billions)).toBe(false);
        });

        it('should_return_false_for_numeric_value_other_than_1', () => {
            expect(MultipliersUtils.isNone(1000)).toBe(false);
        });
    });

    describe('reconciliateMultipliers', () => {
        it('should_return_none_for_empty_array', () => {
            expect(MultipliersUtils.reconciliateMultipliers([])).toBe(EMultiplierId.None);
        });

        it('should_return_the_single_multiplier_when_only_one_truthy_value', () => {
            expect(MultipliersUtils.reconciliateMultipliers([EMultiplierId.Millions])).toBe(EMultiplierId.Millions);
        });

        it('should_return_none_for_array_of_only_falsy_values', () => {
            expect(MultipliersUtils.reconciliateMultipliers([0, 0])).toBe(EMultiplierId.None);
        });

        it('should_return_smallest_multiplier_when_multiple_different_values', () => {
            expect(MultipliersUtils.reconciliateMultipliers([
                EMultiplierId.Millions, EMultiplierId.Thousands
            ])).toBe(EMultiplierId.Thousands);
        });

        it('should_return_none_when_none_and_thousands_are_present', () => {
            expect(MultipliersUtils.reconciliateMultipliers([
                EMultiplierId.None, EMultiplierId.Thousands
            ])).toBe(EMultiplierId.None);
        });

        it('should_return_the_single_unique_when_duplicates_are_present', () => {
            expect(MultipliersUtils.reconciliateMultipliers([
                EMultiplierId.Millions, EMultiplierId.Millions
            ])).toBe(EMultiplierId.Millions);
        });

        it('should_handle_numeric_multiplier_values', () => {
            expect(MultipliersUtils.reconciliateMultipliers([1000, 1000000])).toBe(EMultiplierId.Thousands);
        });

        it('should_pick_smallest_among_three_different_multipliers', () => {
            expect(MultipliersUtils.reconciliateMultipliers([
                EMultiplierId.Billions, EMultiplierId.Millions, EMultiplierId.Thousands
            ])).toBe(EMultiplierId.Thousands);
        });
    });
});
