import {GetAllFilter} from './get-all.filter';

describe('GetAllFilter', () => {
    describe('evaluate', () => {
        it('should_return_true_for_any_value', () => {
            const filter = new GetAllFilter<number>();
            expect(filter.evaluate(42)).toBe(true);
        });

        it('should_return_true_for_null', () => {
            const filter = new GetAllFilter<unknown>();
            expect(filter.evaluate(null)).toBe(true);
        });

        it('should_return_true_for_undefined', () => {
            const filter = new GetAllFilter<unknown>();
            expect(filter.evaluate(undefined)).toBe(true);
        });
    });

    describe('evaluateArray', () => {
        it('should_return_the_original_array_unchanged', () => {
            const filter = new GetAllFilter<number>();
            const input = [1, 2, 3];
            expect(filter.evaluateArray(input)).toEqual([1, 2, 3]);
        });

        it('should_return_the_same_reference', () => {
            const filter = new GetAllFilter<number>();
            const input = [1, 2, 3];
            expect(filter.evaluateArray(input)).toBe(input);
        });

        it('should_return_empty_array_for_empty_input', () => {
            const filter = new GetAllFilter<number>();
            expect(filter.evaluateArray([])).toEqual([]);
        });
    });
});
