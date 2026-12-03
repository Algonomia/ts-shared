import {EDimensionId} from '../composites/dimensions';
import {Opposite} from './opposite';

describe('Opposite', () => {
    it('should negate a positive number', () => {
        expect(Opposite.operate(5)).toBe(-5);
    });

    it('should negate a negative number', () => {
        expect(Opposite.operate(-3)).toBe(3);
    });

    it('should return -0 for 0', () => {
        expect(Opposite.operate(0)).toBe(-0);
    });

    it('should return undefined for undefined', () => {
        expect(Opposite.operate(undefined)).toBeUndefined();
    });

    it('should preserve dimension on complex number', () => {
        expect(Opposite.operate({value: 3, dimension: EDimensionId.Money})).toEqual({
            value: -3, dimension: 'money', multiplier: 'none', precision: undefined
        });
    });

    it('should handle multi-currency value', () => {
        expect(Opposite.operate({value: {eur: 2, main: -5}})).toEqual({
            value: {eur: -2, main: 5}, dimension: 'none', multiplier: 'none', precision: undefined
        });
    });
});
