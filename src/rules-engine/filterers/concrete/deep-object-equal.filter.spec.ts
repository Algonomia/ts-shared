import {DeepObjectEqualFilter} from './deep-object-equal.filter';

interface IAddress {
    city: string;
    zip: string;
}

interface IProfile {
    settings: {
        theme: string;
        notifications: {
            enabled: boolean;
        };
    };
}

interface ITestObj {
    name: string;
    age: number;
    address: IAddress;
    profile: IProfile;
}

describe('DeepObjectEqualFilter', () => {
    describe('evaluate', () => {
        it('should_return_true_when_deep_nested_value_equals_target', () => {
            const filter = new DeepObjectEqualFilter<ITestObj>(['address', 'city'] as (keyof ITestObj)[], 'Paris');
            expect(filter.evaluate({
                name: 'Alice', age: 30,
                address: { city: 'Paris', zip: '75001' },
                profile: { settings: { theme: 'dark', notifications: { enabled: true } } },
            })).toBe(true);
        });

        it('should_return_false_when_deep_nested_value_does_not_equal_target', () => {
            const filter = new DeepObjectEqualFilter<ITestObj>(['address', 'city'] as (keyof ITestObj)[], 'London');
            expect(filter.evaluate({
                name: 'Alice', age: 30,
                address: { city: 'Paris', zip: '75001' },
                profile: { settings: { theme: 'dark', notifications: { enabled: true } } },
            })).toBe(false);
        });

        it('should_access_single_key_like_object_equal_filter', () => {
            const filter = new DeepObjectEqualFilter<ITestObj>(['name'] as (keyof ITestObj)[], 'Alice');
            expect(filter.evaluate({
                name: 'Alice', age: 30,
                address: { city: 'Paris', zip: '75001' },
                profile: { settings: { theme: 'dark', notifications: { enabled: true } } },
            })).toBe(true);
        });

        it('should_access_triple_nested_key', () => {
            const filter = new DeepObjectEqualFilter<ITestObj>(
                ['profile', 'settings', 'notifications', 'enabled'] as (keyof ITestObj)[],
                true,
            );
            expect(filter.evaluate({
                name: 'Alice', age: 30,
                address: { city: 'Paris', zip: '75001' },
                profile: { settings: { theme: 'dark', notifications: { enabled: true } } },
            })).toBe(true);
        });

        it('should_use_strict_equality', () => {
            const filter = new DeepObjectEqualFilter<ITestObj>(['address', 'zip'] as (keyof ITestObj)[], 75001);
            expect(filter.evaluate({
                name: 'Alice', age: 30,
                address: { city: 'Paris', zip: '75001' },
                profile: { settings: { theme: 'dark', notifications: { enabled: true } } },
            })).toBe(false);
        });

        it('should_use_default_empty_array_value_when_undefined_is_passed', () => {
            const filter = new DeepObjectEqualFilter<ITestObj>(['address', 'city'] as (keyof ITestObj)[], undefined);
            expect(filter.evaluate({
                name: 'Alice', age: 30,
                address: { city: 'Paris', zip: '75001' },
                profile: { settings: { theme: 'dark', notifications: { enabled: true } } },
            })).toBe(false);
        });
    });

    describe('evaluateArray', () => {
        it('should_filter_array_of_objects_by_deep_key_equality', () => {
            const filter = new DeepObjectEqualFilter<ITestObj>(['address', 'city'] as (keyof ITestObj)[], 'Paris');
            const input: ITestObj[] = [
                { name: 'Alice', age: 30, address: { city: 'Paris', zip: '75001' }, profile: { settings: { theme: 'dark', notifications: { enabled: true } } } },
                { name: 'Bob', age: 25, address: { city: 'London', zip: 'SW1' }, profile: { settings: { theme: 'light', notifications: { enabled: false } } } },
                { name: 'Charlie', age: 35, address: { city: 'Paris', zip: '75002' }, profile: { settings: { theme: 'dark', notifications: { enabled: true } } } },
            ];
            expect(filter.evaluateArray(input)).toEqual([
                { name: 'Alice', age: 30, address: { city: 'Paris', zip: '75001' }, profile: { settings: { theme: 'dark', notifications: { enabled: true } } } },
                { name: 'Charlie', age: 35, address: { city: 'Paris', zip: '75002' }, profile: { settings: { theme: 'dark', notifications: { enabled: true } } } },
            ]);
        });

        it('should_return_empty_array_for_empty_input', () => {
            const filter = new DeepObjectEqualFilter<ITestObj>(['address', 'city'] as (keyof ITestObj)[], 'Paris');
            expect(filter.evaluateArray([])).toEqual([]);
        });
    });
});
