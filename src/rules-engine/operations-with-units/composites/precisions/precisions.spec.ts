import {PrecisionUtils} from './precisions';

describe('PrecisionUtils', () => {
    describe('reconciliatePrecisions', () => {
        it('should_return_max_precision_from_array', () => {
            expect(PrecisionUtils.reconciliatePrecisions([1, 3, 2])).toBe(3);
        });

        it('should_return_single_precision_value', () => {
            expect(PrecisionUtils.reconciliatePrecisions([5])).toBe(5);
        });

        it('should_return_default_precision_for_empty_array', () => {
            expect(PrecisionUtils.reconciliatePrecisions([], 4)).toBe(4);
        });

        it('should_return_undefined_for_empty_array_without_default', () => {
            expect(PrecisionUtils.reconciliatePrecisions([])).toBeUndefined();
        });

        it('should_filter_out_null_and_undefined_values', () => {
            expect(PrecisionUtils.reconciliatePrecisions(
                [null as unknown as number, 2, undefined as unknown as number, 5]
            )).toBe(5);
        });

        it('should_return_default_when_all_values_are_null_or_undefined', () => {
            expect(PrecisionUtils.reconciliatePrecisions(
                [null as unknown as number, undefined as unknown as number], 7
            )).toBe(7);
        });

        it('should_handle_negative_precision_values', () => {
            expect(PrecisionUtils.reconciliatePrecisions([-2, -5])).toBe(-2);
        });

        it('should_handle_zero_precision', () => {
            expect(PrecisionUtils.reconciliatePrecisions([0, 3])).toBe(3);
        });
    });

    describe('isNone', () => {
        it('should_return_true_for_undefined', () => {
            expect(PrecisionUtils.isNone(undefined)).toBe(true);
        });

        it('should_return_true_for_NaN', () => {
            expect(PrecisionUtils.isNone(NaN)).toBe(true);
        });

        it('should_return_true_for_Infinity', () => {
            expect(PrecisionUtils.isNone(Infinity)).toBe(true);
        });

        it('should_return_true_for_negative_Infinity', () => {
            expect(PrecisionUtils.isNone(-Infinity)).toBe(true);
        });

        it('should_return_false_for_zero', () => {
            expect(PrecisionUtils.isNone(0)).toBe(false);
        });

        it('should_return_false_for_positive_integer', () => {
            expect(PrecisionUtils.isNone(3)).toBe(false);
        });

        it('should_return_false_for_negative_integer', () => {
            expect(PrecisionUtils.isNone(-1)).toBe(false);
        });
    });
});
