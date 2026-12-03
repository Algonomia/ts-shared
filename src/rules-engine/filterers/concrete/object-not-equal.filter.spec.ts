import {ObjectNotEqualFilter} from './object-not-equal.filter';

interface ITestObj {
    name: string;
    age: number;
    status?: string;
}

describe('ObjectNotEqualFilter', () => {
    describe('evaluate', () => {
        it('should_return_false_when_object_key_equals_target_value', () => {
            const filter = new ObjectNotEqualFilter<ITestObj>('name', 'Alice');
            expect(filter.evaluate({ name: 'Alice', age: 30 })).toBe(false);
        });

        it('should_return_true_when_object_key_does_not_equal_target', () => {
            const filter = new ObjectNotEqualFilter<ITestObj>('name', 'Bob');
            expect(filter.evaluate({ name: 'Alice', age: 30 })).toBe(true);
        });

        it('should_use_strict_inequality', () => {
            const filter = new ObjectNotEqualFilter<ITestObj>('age', '25' as unknown);
            expect(filter.evaluate({ name: 'Alice', age: 25 })).toBe(true);
        });

        it('should_use_default_empty_array_value_when_undefined_is_passed', () => {
            const filter = new ObjectNotEqualFilter<ITestObj>('status', undefined);
            expect(filter.evaluate({ name: 'Alice', age: 30 })).toBe(true);
        });

        it('should_return_true_for_undefined_property_vs_null_target', () => {
            const filter = new ObjectNotEqualFilter<ITestObj>('status', null);
            expect(filter.evaluate({ name: 'Alice', age: 30 })).toBe(true);
        });
    });

    describe('evaluateArray', () => {
        it('should_exclude_objects_where_key_equals_target', () => {
            const filter = new ObjectNotEqualFilter<ITestObj>('name', 'Alice');
            const input = [
                { name: 'Alice', age: 30 },
                { name: 'Bob', age: 25 },
                { name: 'Alice', age: 35 },
            ];
            expect(filter.evaluateArray(input)).toEqual([
                { name: 'Bob', age: 25 },
            ]);
        });

        it('should_return_empty_array_for_empty_input', () => {
            const filter = new ObjectNotEqualFilter<ITestObj>('name', 'Alice');
            expect(filter.evaluateArray([])).toEqual([]);
        });
    });
});
