import {EDimensionId} from '../composites/dimensions';
import {Inverse} from './inverse';

describe('Inverse', () => {
    it('should return reciprocal of a number', () => {
        expect(Inverse.operate(4)).toBe(0.25);
        expect(Inverse.operate(2)).toBe(0.5);
    });

    it('should return undefined for 0', () => {
        expect(Inverse.operate(0)).toBeUndefined();
    });

    it('should return undefined for undefined', () => {
        expect(Inverse.operate(undefined)).toBeUndefined();
    });

    it('should invert dimension', () => {
        expect(Inverse.operate({value: 2, dimension: EDimensionId.Money})).toEqual({
            value: 0.5, dimension: {dimension_id: 'money', power: -1}, multiplier: 'none', precision: undefined
        });
    });

    it('should handle multi-currency value', () => {
        expect(Inverse.operate({value: {eur: 2, main: 4}})).toEqual({
            value: {eur: 0.5, main: 0.25}, dimension: 'none', multiplier: 'none', precision: undefined
        });
    });
});
