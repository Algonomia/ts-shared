import {EqualFilter} from './equal.filter';

describe('EqualFilter', () => {
    describe('evaluate', () => {
        it('should_return_true_when_value_strictly_equals_target', () => {
            const filter = new EqualFilter(42);
            expect(filter.evaluate(42)).toBe(true);
        });

        it('should_return_false_when_value_does_not_equal_target', () => {
            const filter = new EqualFilter(42);
            expect(filter.evaluate(99)).toBe(false);
        });

        it('should_use_strict_equality_not_loose', () => {
            const filter = new EqualFilter(0);
            expect(filter.evaluate(false as unknown as number)).toBe(false);
        });

        it('should_match_string_values', () => {
            const filter = new EqualFilter('hello');
            expect(filter.evaluate('hello')).toBe(true);
            expect(filter.evaluate('world')).toBe(false);
        });

        it('should_not_match_undefined_against_null', () => {
            const filter = new EqualFilter<unknown>(undefined);
            expect(filter.evaluate(null)).toBe(false);
        });

        it('should_match_null_against_null', () => {
            const filter = new EqualFilter<unknown>(null);
            expect(filter.evaluate(null)).toBe(true);
        });

        it('should_match_undefined_against_undefined', () => {
            const filter = new EqualFilter<unknown>(undefined);
            expect(filter.evaluate(undefined)).toBe(true);
        });

        it('should_not_coerce_string_number', () => {
            const filter = new EqualFilter<unknown>(1);
            expect(filter.evaluate('1')).toBe(false);
        });

        it('should_not_match_different_object_references', () => {
            const filter = new EqualFilter<unknown>({ a: 1 });
            expect(filter.evaluate({ a: 1 })).toBe(false);
        });

        it('should_match_same_object_reference', () => {
            const obj = { a: 1 };
            const filter = new EqualFilter(obj);
            expect(filter.evaluate(obj)).toBe(true);
        });
    });

    describe('evaluateArray', () => {
        it('should_return_only_matching_elements', () => {
            const filter = new EqualFilter(2);
            expect(filter.evaluateArray([1, 2, 3, 2, 4])).toEqual([2, 2]);
        });

        it('should_return_empty_array_when_no_match', () => {
            const filter = new EqualFilter(99);
            expect(filter.evaluateArray([1, 2, 3])).toEqual([]);
        });

        it('should_return_empty_array_for_empty_input', () => {
            const filter = new EqualFilter(1);
            expect(filter.evaluateArray([])).toEqual([]);
        });
    });
});
