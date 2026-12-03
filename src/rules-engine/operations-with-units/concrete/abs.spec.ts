import {EDimensionId} from '../composites/dimensions';
import {Abs} from './abs';

describe('Abs', () => {
    it('should return absolute value of positive number', () => {
        expect(Abs.operate(5)).toBe(5);
    });

    it('should return absolute value of negative number', () => {
        expect(Abs.operate(-5)).toBe(5);
    });

    it('should return 0 for 0', () => {
        expect(Abs.operate(0)).toBe(0);
    });

    it('should return undefined for undefined', () => {
        expect(Abs.operate(undefined)).toBeUndefined();
    });

    it('should preserve dimension on complex number', () => {
        expect(Abs.operate({value: -3, dimension: EDimensionId.Money})).toEqual({
            value: 3, dimension: 'money', multiplier: 'none', precision: undefined
        });
    });

    it('should handle multi-currency value', () => {
        expect(Abs.operate({value: {eur: -2, main: -5}})).toEqual({
            value: {eur: 2, main: 5}, dimension: 'none', multiplier: 'none', precision: undefined
        });
    });
});
