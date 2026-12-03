import {OrFilter} from './or.filter';
import {EqualFilter} from './equal.filter';
import {AndFilter} from './and.filter';
import {ObjectEqualFilter} from './object-equal.filter';

describe('OrFilter', () => {
    describe('evaluate', () => {
        it('should_return_true_when_at_least_one_sub_filter_passes', () => {
            const filter = new OrFilter([
                new EqualFilter(1),
                new EqualFilter(2),
            ]);
            expect(filter.evaluate(2)).toBe(true);
        });

        it('should_return_false_when_no_sub_filter_passes', () => {
            const filter = new OrFilter([
                new EqualFilter(1),
                new EqualFilter(2),
            ]);
            expect(filter.evaluate(3)).toBe(false);
        });

        it('should_return_false_with_empty_sub_filters', () => {
            const filter = new OrFilter<number>([]);
            expect(filter.evaluate(42)).toBe(false);
        });

        it('should_return_false_with_default_empty_sub_filters', () => {
            const filter = new OrFilter<number>();
            expect(filter.evaluate(42)).toBe(false);
        });

        it('should_return_true_when_single_sub_filter_matches', () => {
            const filter = new OrFilter([new EqualFilter(5)]);
            expect(filter.evaluate(5)).toBe(true);
        });

        it('should_return_false_when_single_sub_filter_rejects', () => {
            const filter = new OrFilter([new EqualFilter(5)]);
            expect(filter.evaluate(3)).toBe(false);
        });

        it('should_support_object_sub_filters', () => {
            const filter = new OrFilter<{ name: string; age: number }>([
                new ObjectEqualFilter('name', 'Alice'),
                new ObjectEqualFilter('name', 'Bob'),
            ]);
            expect(filter.evaluate({ name: 'Alice', age: 30 })).toBe(true);
            expect(filter.evaluate({ name: 'Bob', age: 25 })).toBe(true);
            expect(filter.evaluate({ name: 'Charlie', age: 30 })).toBe(false);
        });

        it('should_support_nested_and_inside_or', () => {
            const filter = new OrFilter<{ name: string; age: number }>([
                new AndFilter([
                    new ObjectEqualFilter('name', 'Alice'),
                    new ObjectEqualFilter('age', 30),
                ]),
                new ObjectEqualFilter('name', 'Bob'),
            ]);
            expect(filter.evaluate({ name: 'Alice', age: 30 })).toBe(true);
            expect(filter.evaluate({ name: 'Alice', age: 25 })).toBe(false);
            expect(filter.evaluate({ name: 'Bob', age: 99 })).toBe(true);
        });
    });

    describe('evaluateArray', () => {
        it('should_keep_elements_passing_any_sub_filter', () => {
            const filter = new OrFilter([
                new EqualFilter(1),
                new EqualFilter(3),
            ]);
            expect(filter.evaluateArray([1, 2, 3, 4])).toEqual([1, 3]);
        });

        it('should_return_empty_array_for_empty_input', () => {
            const filter = new OrFilter([new EqualFilter(1)]);
            expect(filter.evaluateArray([])).toEqual([]);
        });
    });
});
