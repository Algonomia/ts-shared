import {EDimensionId} from '../composites/dimensions';
import {Min} from './min';

describe('Min', () => {
    it('should return minimum of simple numbers', () => {
        expect(Min.operate(3, 1, 5)).toBe(1);
        expect(Min.operate(7, 2)).toBe(2);
    });

    it('should return the number when only one argument', () => {
        expect(Min.operate(4)).toBe(4);
    });

    it('should return undefined when all undefined', () => {
        expect(Min.operate(undefined, undefined)).toBeUndefined();
    });

    it('should handle complex numbers with dimension', () => {
        expect(Min.operate(
            {value: 5, dimension: EDimensionId.Money},
            {value: 2, dimension: EDimensionId.Money}
        )).toEqual({value: 2, dimension: 'money', multiplier: 'none', precision: undefined});
    });

    it('should handle multi-currency values', () => {
        expect(Min.operate(
            {value: {eur: 3, main: 1}},
            {value: {eur: 1, main: 5}}
        )).toEqual({value: {eur: 1, main: 1}, dimension: 'none', multiplier: 'none', precision: undefined});
    });
});
