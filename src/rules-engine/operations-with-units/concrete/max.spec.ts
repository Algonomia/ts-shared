import {EDimensionId} from '../composites/dimensions';
import {Max} from './max';

describe('Max', () => {
    it('should return maximum of simple numbers', () => {
        expect(Max.operate(3, 1, 5)).toBe(5);
        expect(Max.operate(7, 2)).toBe(7);
    });

    it('should return the number when only one argument', () => {
        expect(Max.operate(4)).toBe(4);
    });

    it('should return undefined when all undefined', () => {
        expect(Max.operate(undefined, undefined)).toBeUndefined();
    });

    it('should handle complex numbers with dimension', () => {
        expect(Max.operate(
            {value: 5, dimension: EDimensionId.Money},
            {value: 2, dimension: EDimensionId.Money}
        )).toEqual({value: 5, dimension: 'money', multiplier: 'none', precision: undefined});
    });

    it('should handle multi-currency values', () => {
        expect(Max.operate(
            {value: {eur: 3, main: 1}},
            {value: {eur: 1, main: 5}}
        )).toEqual({value: {eur: 3, main: 5}, dimension: 'none', multiplier: 'none', precision: undefined});
    });
});
