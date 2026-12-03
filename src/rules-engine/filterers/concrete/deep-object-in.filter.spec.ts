import {DeepObjectInFilter} from './deep-object-in.filter';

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

describe('DeepObjectInFilter', () => {
    describe('evaluate', () => {
        it('should_return_true_when_deep_nested_value_is_in_the_set', () => {
            const filter = new DeepObjectInFilter<ITestObj>(['address', 'city'] as (keyof ITestObj)[], ['Paris', 'London']);
            expect(filter.evaluate({
                name: 'Alice', age: 30,
                address: { city: 'Paris', zip: '75001' },
                profile: { settings: { theme: 'dark', notifications: { enabled: true } } },
            })).toBe(true);
        });

        it('should_return_false_when_deep_nested_value_is_not_in_the_set', () => {
            const filter = new DeepObjectInFilter<ITestObj>(['address', 'city'] as (keyof ITestObj)[], ['Berlin', 'London']);
            expect(filter.evaluate({
                name: 'Alice', age: 30,
                address: { city: 'Paris', zip: '75001' },
                profile: { settings: { theme: 'dark', notifications: { enabled: true } } },
            })).toBe(false);
        });

        it('should_access_single_key_like_object_in_filter', () => {
            const filter = new DeepObjectInFilter<ITestObj>(['name'] as (keyof ITestObj)[], ['Alice', 'Bob']);
            expect(filter.evaluate({
                name: 'Alice', age: 30,
                address: { city: 'Paris', zip: '75001' },
                profile: { settings: { theme: 'dark', notifications: { enabled: true } } },
            })).toBe(true);
        });

        it('should_access_triple_nested_key', () => {
            const filter = new DeepObjectInFilter<ITestObj>(
                ['profile', 'settings', 'notifications', 'enabled'] as (keyof ITestObj)[],
                [true],
            );
            expect(filter.evaluate({
                name: 'Alice', age: 30,
                address: { city: 'Paris', zip: '75001' },
                profile: { settings: { theme: 'dark', notifications: { enabled: true } } },
            })).toBe(true);
        });

        it('should_use_strict_equality', () => {
            const filter = new DeepObjectInFilter<ITestObj>(['address', 'zip'] as (keyof ITestObj)[], [75001]);
            expect(filter.evaluate({
                name: 'Alice', age: 30,
                address: { city: 'Paris', zip: '75001' },
                profile: { settings: { theme: 'dark', notifications: { enabled: true } } },
            })).toBe(false);
        });

        it('should_return_false_for_empty_values_set', () => {
            const filter = new DeepObjectInFilter<ITestObj>(['address', 'city'] as (keyof ITestObj)[], []);
            expect(filter.evaluate({
                name: 'Alice', age: 30,
                address: { city: 'Paris', zip: '75001' },
                profile: { settings: { theme: 'dark', notifications: { enabled: true } } },
            })).toBe(false);
        });

        it('should_return_false_for_default_empty_values_set', () => {
            const filter = new DeepObjectInFilter<ITestObj>(['address', 'city'] as (keyof ITestObj)[]);
            expect(filter.evaluate({
                name: 'Alice', age: 30,
                address: { city: 'Paris', zip: '75001' },
                profile: { settings: { theme: 'dark', notifications: { enabled: true } } },
            })).toBe(false);
        });

        it('should_match_undefined_deep_access_against_set_containing_undefined', () => {
            const filter = new DeepObjectInFilter<ITestObj>(['address', 'missing'] as (keyof ITestObj)[], [undefined, 'Paris']);
            expect(filter.evaluate({
                name: 'Alice', age: 30,
                address: { city: 'Paris', zip: '75001' },
                profile: { settings: { theme: 'dark', notifications: { enabled: true } } },
            })).toBe(true);
        });

        it('should_not_match_undefined_deep_access_against_set_without_undefined', () => {
            const filter = new DeepObjectInFilter<ITestObj>(['address', 'missing'] as (keyof ITestObj)[], [null, 'Paris']);
            expect(filter.evaluate({
                name: 'Alice', age: 30,
                address: { city: 'Paris', zip: '75001' },
                profile: { settings: { theme: 'dark', notifications: { enabled: true } } },
            })).toBe(false);
        });
    });

    describe('evaluateArray', () => {
        it('should_filter_array_of_objects_by_deep_key_set_membership', () => {
            const filter = new DeepObjectInFilter<ITestObj>(['address', 'city'] as (keyof ITestObj)[], ['Paris', 'Berlin']);
            const input: ITestObj[] = [
                { name: 'Alice', age: 30, address: { city: 'Paris', zip: '75001' }, profile: { settings: { theme: 'dark', notifications: { enabled: true } } } },
                { name: 'Bob', age: 25, address: { city: 'London', zip: 'SW1' }, profile: { settings: { theme: 'light', notifications: { enabled: false } } } },
                { name: 'Charlie', age: 35, address: { city: 'Berlin', zip: '10115' }, profile: { settings: { theme: 'dark', notifications: { enabled: true } } } },
            ];
            expect(filter.evaluateArray(input)).toEqual([
                { name: 'Alice', age: 30, address: { city: 'Paris', zip: '75001' }, profile: { settings: { theme: 'dark', notifications: { enabled: true } } } },
                { name: 'Charlie', age: 35, address: { city: 'Berlin', zip: '10115' }, profile: { settings: { theme: 'dark', notifications: { enabled: true } } } },
            ]);
        });

        it('should_return_empty_array_for_empty_input', () => {
            const filter = new DeepObjectInFilter<ITestObj>(['address', 'city'] as (keyof ITestObj)[], ['Paris']);
            expect(filter.evaluateArray([])).toEqual([]);
        });
    });
});
