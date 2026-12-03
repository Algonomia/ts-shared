import {EDimensionId} from '../composites/dimensions';
import {AovBxCIfBpositive} from './a_over_b_mult_c_if_sup_0';

describe('AovBxCIfBpositive', () => {
    it('should compute a/b*c when b > 0', () => {
        expect(AovBxCIfBpositive.operate(10, 2, 3)).toBe(15);
    });

    it('should return 0 when b is 0', () => {
        expect(AovBxCIfBpositive.operate(10, 0, 3)).toBe(0);
    });

    it('should return 0 when b is negative', () => {
        expect(AovBxCIfBpositive.operate(10, -2, 3)).toBe(0);
    });

    it('should return undefined when all are undefined', () => {
        expect(AovBxCIfBpositive.operate(undefined, undefined, undefined)).toBeUndefined();
    });

    it('should handle complex numbers with dimensions', () => {
        expect(AovBxCIfBpositive.operate(
            {value: 10, dimension: EDimensionId.Money},
            {value: 2, dimension: EDimensionId.Fte},
            {value: 3, dimension: EDimensionId.Fte}
        )).toEqual({
            value: 15,
            dimension: 'money',
            multiplier: 'none',
            precision: undefined
        });
    });

    it('should return 0 for complex numbers when b <= 0', () => {
        expect(AovBxCIfBpositive.operate(
            {value: 10, dimension: EDimensionId.Money},
            {value: -1, dimension: EDimensionId.Fte},
            {value: 3, dimension: EDimensionId.Fte}
        )).toBe(0);
    });
});
