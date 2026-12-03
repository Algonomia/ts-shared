import {InFilter} from './in.filter';

describe('InFilter', () => {
    describe('evaluate', () => {
        it('should_return_true_when_value_is_in_the_set', () => {
            const filter = new InFilter([1, 2, 3]);
            expect(filter.evaluate(2)).toBe(true);
        });

        it('should_return_false_when_value_is_not_in_the_set', () => {
            const filter = new InFilter([1, 2, 3]);
            expect(filter.evaluate(4)).toBe(false);
        });

        it('should_return_false_for_empty_values_set', () => {
            const filter = new InFilter<number>([]);
            expect(filter.evaluate(1)).toBe(false);
        });

        it('should_return_false_for_default_empty_values_set', () => {
            const filter = new InFilter<number>();
            expect(filter.evaluate(1)).toBe(false);
        });

        it('should_use_strict_equality_for_comparison', () => {
            const filter = new InFilter<unknown>([0, '', false]);
            expect(filter.evaluate(null)).toBe(false);
            expect(filter.evaluate(undefined)).toBe(false);
        });

        it('should_match_string_values', () => {
            const filter = new InFilter(['a', 'b', 'c']);
            expect(filter.evaluate('b')).toBe(true);
            expect(filter.evaluate('d')).toBe(false);
        });

        it('should_match_null_in_set', () => {
            const filter = new InFilter<unknown>([null, 1, 2]);
            expect(filter.evaluate(null)).toBe(true);
        });

        it('should_match_undefined_in_set', () => {
            const filter = new InFilter<unknown>([undefined, 1, 2]);
            expect(filter.evaluate(undefined)).toBe(true);
        });
    });

    describe('evaluateArray', () => {
        it('should_keep_only_elements_in_the_set', () => {
            const filter = new InFilter([2, 4]);
            expect(filter.evaluateArray([1, 2, 3, 4, 5])).toEqual([2, 4]);
        });

        it('should_return_empty_array_when_nothing_matches', () => {
            const filter = new InFilter([10, 20]);
            expect(filter.evaluateArray([1, 2, 3])).toEqual([]);
        });

        it('should_return_empty_array_for_empty_input', () => {
            const filter = new InFilter([1, 2]);
            expect(filter.evaluateArray([])).toEqual([]);
        });
    });
});
