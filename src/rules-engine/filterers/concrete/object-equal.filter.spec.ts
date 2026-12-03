import {ObjectEqualFilter} from './object-equal.filter';

interface ITestObj {
    name: string;
    age: number;
    status?: string;
}

describe('ObjectEqualFilter', () => {
    describe('evaluate', () => {
        it('should_return_true_when_object_key_equals_target_value', () => {
            const filter = new ObjectEqualFilter<ITestObj>('name', 'Alice');
            expect(filter.evaluate({ name: 'Alice', age: 30 })).toBe(true);
        });

        it('should_return_false_when_object_key_does_not_equal_target', () => {
            const filter = new ObjectEqualFilter<ITestObj>('name', 'Bob');
            expect(filter.evaluate({ name: 'Alice', age: 30 })).toBe(false);
        });

        it('should_compare_numeric_keys', () => {
            const filter = new ObjectEqualFilter<ITestObj>('age', 25);
            expect(filter.evaluate({ name: 'Alice', age: 25 })).toBe(true);
            expect(filter.evaluate({ name: 'Alice', age: 30 })).toBe(false);
        });

        it('should_use_strict_equality', () => {
            const filter = new ObjectEqualFilter<ITestObj>('age', '25' as unknown);
            expect(filter.evaluate({ name: 'Alice', age: 25 })).toBe(false);
        });

        it('should_use_default_empty_array_value_when_undefined_is_passed', () => {
            const filter = new ObjectEqualFilter<ITestObj>('status', undefined);
            expect(filter.evaluate({ name: 'Alice', age: 30 })).toBe(false);
        });

        it('should_not_match_undefined_property_against_null', () => {
            const filter = new ObjectEqualFilter<ITestObj>('status', null);
            expect(filter.evaluate({ name: 'Alice', age: 30 })).toBe(false);
        });
    });

    describe('evaluateArray', () => {
        it('should_filter_array_of_objects_by_key_equality', () => {
            const filter = new ObjectEqualFilter<ITestObj>('name', 'Alice');
            const input = [
                { name: 'Alice', age: 30 },
                { name: 'Bob', age: 25 },
                { name: 'Alice', age: 35 },
            ];
            expect(filter.evaluateArray(input)).toEqual([
                { name: 'Alice', age: 30 },
                { name: 'Alice', age: 35 },
            ]);
        });

        it('should_return_empty_array_for_empty_input', () => {
            const filter = new ObjectEqualFilter<ITestObj>('name', 'Alice');
            expect(filter.evaluateArray([])).toEqual([]);
        });
    });
});
