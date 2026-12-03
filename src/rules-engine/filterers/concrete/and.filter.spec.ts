import {AndFilter} from './and.filter';
import {InFilter} from './in.filter';
import {NotEqualFilter} from './not-equal.filter';
import {EqualFilter} from './equal.filter';
import {ObjectEqualFilter} from './object-equal.filter';
import {ObjectInFilter} from './object-in.filter';

describe('AndFilter', () => {
    describe('evaluate', () => {
        it('should_return_true_when_all_sub_filters_pass', () => {
            const filter = new AndFilter([
                new InFilter([1, 2, 3]),
                new NotEqualFilter(3),
            ]);
            expect(filter.evaluate(2)).toBe(true);
        });

        it('should_return_false_when_any_sub_filter_fails', () => {
            const filter = new AndFilter([
                new InFilter([1, 2, 3]),
                new NotEqualFilter(2),
            ]);
            expect(filter.evaluate(2)).toBe(false);
        });

        it('should_return_true_with_empty_sub_filters', () => {
            const filter = new AndFilter<number>([]);
            expect(filter.evaluate(42)).toBe(true);
        });

        it('should_return_true_with_default_empty_sub_filters', () => {
            const filter = new AndFilter<number>();
            expect(filter.evaluate(42)).toBe(true);
        });

        it('should_return_false_when_single_sub_filter_rejects', () => {
            const filter = new AndFilter([new EqualFilter(5)]);
            expect(filter.evaluate(3)).toBe(false);
        });

        it('should_return_true_when_single_sub_filter_accepts', () => {
            const filter = new AndFilter([new EqualFilter(5)]);
            expect(filter.evaluate(5)).toBe(true);
        });

        it('should_support_object_sub_filters', () => {
            const filter = new AndFilter<{ name: string; age: number }>([
                new ObjectEqualFilter('name', 'Alice'),
                new ObjectInFilter('age', [30, 35]),
            ]);
            expect(filter.evaluate({ name: 'Alice', age: 30 })).toBe(true);
            expect(filter.evaluate({ name: 'Alice', age: 25 })).toBe(false);
            expect(filter.evaluate({ name: 'Bob', age: 30 })).toBe(false);
        });
    });

    describe('evaluateArray', () => {
        it('should_keep_only_elements_passing_all_sub_filters', () => {
            const filter = new AndFilter([
                new InFilter([1, 2, 3, 4]),
                new NotEqualFilter(3),
            ]);
            expect(filter.evaluateArray([1, 2, 3, 4, 5])).toEqual([1, 2, 4]);
        });

        it('should_return_empty_array_for_empty_input', () => {
            const filter = new AndFilter([new EqualFilter(1)]);
            expect(filter.evaluateArray([])).toEqual([]);
        });
    });
});
