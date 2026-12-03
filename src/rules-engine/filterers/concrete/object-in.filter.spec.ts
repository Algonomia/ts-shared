import {ObjectInFilter} from './object-in.filter';

interface ITestObj {
    name: string;
    age: number;
    status?: string;
}

describe('ObjectInFilter', () => {
    describe('evaluate', () => {
        it('should_return_true_when_object_key_value_is_in_the_set', () => {
            const filter = new ObjectInFilter<ITestObj>('name', ['Alice', 'Bob']);
            expect(filter.evaluate({ name: 'Alice', age: 30 })).toBe(true);
        });

        it('should_return_false_when_object_key_value_is_not_in_the_set', () => {
            const filter = new ObjectInFilter<ITestObj>('name', ['Alice', 'Bob']);
            expect(filter.evaluate({ name: 'Charlie', age: 30 })).toBe(false);
        });

        it('should_return_false_for_empty_values_set', () => {
            const filter = new ObjectInFilter<ITestObj>('name', []);
            expect(filter.evaluate({ name: 'Alice', age: 30 })).toBe(false);
        });

        it('should_return_false_for_default_empty_values_set', () => {
            const filter = new ObjectInFilter<ITestObj>('name');
            expect(filter.evaluate({ name: 'Alice', age: 30 })).toBe(false);
        });

        it('should_use_strict_equality_for_comparison', () => {
            const filter = new ObjectInFilter<ITestObj>('age', ['25']);
            expect(filter.evaluate({ name: 'Alice', age: 25 })).toBe(false);
        });

        it('should_match_undefined_property_in_set_containing_undefined', () => {
            const filter = new ObjectInFilter<ITestObj>('status', [undefined, 'active']);
            expect(filter.evaluate({ name: 'Alice', age: 30 })).toBe(true);
        });

        it('should_not_match_undefined_property_against_set_with_null', () => {
            const filter = new ObjectInFilter<ITestObj>('status', [null, 'active']);
            expect(filter.evaluate({ name: 'Alice', age: 30 })).toBe(false);
        });
    });

    describe('evaluateArray', () => {
        it('should_keep_objects_whose_key_value_is_in_the_set', () => {
            const filter = new ObjectInFilter<ITestObj>('name', ['Alice', 'Charlie']);
            const input = [
                { name: 'Alice', age: 30 },
                { name: 'Bob', age: 25 },
                { name: 'Charlie', age: 35 },
            ];
            expect(filter.evaluateArray(input)).toEqual([
                { name: 'Alice', age: 30 },
                { name: 'Charlie', age: 35 },
            ]);
        });

        it('should_return_empty_array_for_empty_input', () => {
            const filter = new ObjectInFilter<ITestObj>('name', ['Alice']);
            expect(filter.evaluateArray([])).toEqual([]);
        });
    });
});
