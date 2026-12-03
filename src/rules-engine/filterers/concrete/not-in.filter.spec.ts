import {NotInFilter} from './not-in.filter';

describe('NotInFilter', () => {
    describe('evaluate', () => {
        it('should_return_false_when_value_is_in_the_set', () => {
            const filter = new NotInFilter([1, 2, 3]);
            expect(filter.evaluate(2)).toBe(false);
        });

        it('should_return_true_when_value_is_not_in_the_set', () => {
            const filter = new NotInFilter([1, 2, 3]);
            expect(filter.evaluate(4)).toBe(true);
        });

        it('should_return_true_for_empty_values_set', () => {
            const filter = new NotInFilter<number>([]);
            expect(filter.evaluate(1)).toBe(true);
        });

        it('should_return_true_for_default_empty_values_set', () => {
            const filter = new NotInFilter<number>();
            expect(filter.evaluate(1)).toBe(true);
        });

        it('should_use_strict_equality_for_comparison', () => {
            const filter = new NotInFilter<unknown>([0, '', false]);
            expect(filter.evaluate(null)).toBe(true);
            expect(filter.evaluate(undefined)).toBe(true);
        });

        it('should_reject_null_when_null_is_in_set', () => {
            const filter = new NotInFilter<unknown>([null, 1, 2]);
            expect(filter.evaluate(null)).toBe(false);
        });
    });

    describe('evaluateArray', () => {
        it('should_exclude_elements_in_the_set', () => {
            const filter = new NotInFilter([2, 4]);
            expect(filter.evaluateArray([1, 2, 3, 4, 5])).toEqual([1, 3, 5]);
        });

        it('should_return_all_elements_when_nothing_matches', () => {
            const filter = new NotInFilter([10, 20]);
            expect(filter.evaluateArray([1, 2, 3])).toEqual([1, 2, 3]);
        });

        it('should_return_empty_array_for_empty_input', () => {
            const filter = new NotInFilter([1, 2]);
            expect(filter.evaluateArray([])).toEqual([]);
        });
    });
});
