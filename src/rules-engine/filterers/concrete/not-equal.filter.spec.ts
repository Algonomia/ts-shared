import {NotEqualFilter} from './not-equal.filter';

describe('NotEqualFilter', () => {
    describe('evaluate', () => {
        it('should_return_false_when_value_strictly_equals_target', () => {
            const filter = new NotEqualFilter(42);
            expect(filter.evaluate(42)).toBe(false);
        });

        it('should_return_true_when_value_does_not_equal_target', () => {
            const filter = new NotEqualFilter(42);
            expect(filter.evaluate(99)).toBe(true);
        });

        it('should_use_strict_inequality', () => {
            const filter = new NotEqualFilter(0);
            expect(filter.evaluate(false as unknown as number)).toBe(true);
        });

        it('should_return_true_for_null_vs_undefined', () => {
            const filter = new NotEqualFilter<unknown>(null);
            expect(filter.evaluate(undefined)).toBe(true);
        });

        it('should_return_false_for_null_vs_null', () => {
            const filter = new NotEqualFilter<unknown>(null);
            expect(filter.evaluate(null)).toBe(false);
        });

        it('should_not_coerce_string_number', () => {
            const filter = new NotEqualFilter<unknown>(1);
            expect(filter.evaluate('1')).toBe(true);
        });
    });

    describe('evaluateArray', () => {
        it('should_exclude_matching_elements', () => {
            const filter = new NotEqualFilter(2);
            expect(filter.evaluateArray([1, 2, 3, 2, 4])).toEqual([1, 3, 4]);
        });

        it('should_return_all_elements_when_none_match', () => {
            const filter = new NotEqualFilter(99);
            expect(filter.evaluateArray([1, 2, 3])).toEqual([1, 2, 3]);
        });

        it('should_return_empty_array_for_empty_input', () => {
            const filter = new NotEqualFilter(1);
            expect(filter.evaluateArray([])).toEqual([]);
        });
    });
});
