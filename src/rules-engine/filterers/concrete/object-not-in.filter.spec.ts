import {ObjectNotInFilter} from './object-not-in.filter';

interface ITestObj {
    name: string;
    age: number;
    status?: string;
}

describe('ObjectNotInFilter', () => {
    describe('evaluate', () => {
        it('should_return_false_when_object_key_value_is_in_the_set', () => {
            const filter = new ObjectNotInFilter<ITestObj>('name', ['Alice', 'Bob']);
            expect(filter.evaluate({ name: 'Alice', age: 30 })).toBe(false);
        });

        it('should_return_true_when_object_key_value_is_not_in_the_set', () => {
            const filter = new ObjectNotInFilter<ITestObj>('name', ['Alice', 'Bob']);
            expect(filter.evaluate({ name: 'Charlie', age: 30 })).toBe(true);
        });

        it('should_return_true_for_empty_values_set', () => {
            const filter = new ObjectNotInFilter<ITestObj>('name', []);
            expect(filter.evaluate({ name: 'Alice', age: 30 })).toBe(true);
        });

        it('should_return_true_for_default_empty_values_set', () => {
            const filter = new ObjectNotInFilter<ITestObj>('name');
            expect(filter.evaluate({ name: 'Alice', age: 30 })).toBe(true);
        });

        it('should_use_strict_equality_for_comparison', () => {
            const filter = new ObjectNotInFilter<ITestObj>('age', ['25']);
            expect(filter.evaluate({ name: 'Alice', age: 25 })).toBe(true);
        });

        it('should_not_exclude_undefined_property_when_set_contains_null', () => {
            const filter = new ObjectNotInFilter<ITestObj>('status', [null, 'active']);
            expect(filter.evaluate({ name: 'Alice', age: 30 })).toBe(true);
        });

        it('should_exclude_undefined_property_when_set_contains_undefined', () => {
            const filter = new ObjectNotInFilter<ITestObj>('status', [undefined, 'active']);
            expect(filter.evaluate({ name: 'Alice', age: 30 })).toBe(false);
        });
    });

    describe('evaluateArray', () => {
        it('should_exclude_objects_whose_key_value_is_in_the_set', () => {
            const filter = new ObjectNotInFilter<ITestObj>('name', ['Alice', 'Charlie']);
            const input = [
                { name: 'Alice', age: 30 },
                { name: 'Bob', age: 25 },
                { name: 'Charlie', age: 35 },
            ];
            expect(filter.evaluateArray(input)).toEqual([
                { name: 'Bob', age: 25 },
            ]);
        });

        it('should_return_empty_array_for_empty_input', () => {
            const filter = new ObjectNotInFilter<ITestObj>('name', ['Alice']);
            expect(filter.evaluateArray([])).toEqual([]);
        });
    });
});
