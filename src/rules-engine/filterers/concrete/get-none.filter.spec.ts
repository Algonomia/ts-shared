import {GetNoneFilter} from './get-none.filter';

describe('GetNoneFilter', () => {
    describe('evaluate', () => {
        it('should_return_false_for_any_value', () => {
            const filter = new GetNoneFilter<number>();
            expect(filter.evaluate(42)).toBe(false);
        });

        it('should_return_false_for_null', () => {
            const filter = new GetNoneFilter<unknown>();
            expect(filter.evaluate(null)).toBe(false);
        });

        it('should_return_false_for_undefined', () => {
            const filter = new GetNoneFilter<unknown>();
            expect(filter.evaluate(undefined)).toBe(false);
        });
    });

    describe('evaluateArray', () => {
        it('should_return_empty_array_regardless_of_input', () => {
            const filter = new GetNoneFilter<number>();
            expect(filter.evaluateArray([1, 2, 3])).toEqual([]);
        });

        it('should_return_empty_array_for_empty_input', () => {
            const filter = new GetNoneFilter<number>();
            expect(filter.evaluateArray([])).toEqual([]);
        });

        it('should_not_return_the_same_reference_as_input', () => {
            const filter = new GetNoneFilter<number>();
            const input = [1, 2, 3];
            expect(filter.evaluateArray(input)).not.toBe(input);
        });
    });
});
