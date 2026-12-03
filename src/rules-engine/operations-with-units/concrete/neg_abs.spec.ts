import {EDimensionId} from '../composites/dimensions';
import {NegAbs} from './neg_abs';

describe('NegAbs', () => {
    it('should return negative absolute of positive number', () => {
        expect(NegAbs.operate(5)).toBe(-5);
    });

    it('should return negative absolute of negative number', () => {
        expect(NegAbs.operate(-3)).toBe(-3);
    });

    it('should return -0 for 0', () => {
        expect(NegAbs.operate(0)).toBe(-0);
    });

    it('should return undefined for undefined', () => {
        expect(NegAbs.operate(undefined)).toBeUndefined();
    });

    it('should preserve dimension on complex number', () => {
        expect(NegAbs.operate({value: 3, dimension: EDimensionId.Money})).toEqual({
            value: -3, dimension: 'money', multiplier: 'none', precision: undefined
        });
    });

    it('should handle multi-currency value', () => {
        expect(NegAbs.operate({value: {eur: 2, main: -5}})).toEqual({
            value: {eur: -2, main: -5}, dimension: 'none', multiplier: 'none', precision: undefined
        });
    });
});
