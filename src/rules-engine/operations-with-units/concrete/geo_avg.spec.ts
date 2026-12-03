import {EDimensionId} from '../composites/dimensions';
import {GeoAvg} from './geo_avg';

describe('GeoAvg', () => {
    it('should compute the geometric average of simple numbers', () => {
        expect(GeoAvg.operate(2, 8)).toBe(4);
    });

    it('should keep the sign of a negative product', () => {
        expect(GeoAvg.operate(-2, 8)).toBe(-4);
    });

    it('should ignore undefined values', () => {
        expect(GeoAvg.operate(2, undefined, 8)).toBe(4);
    });

    it('should return undefined when every value is undefined', () => {
        expect(GeoAvg.operate(undefined, undefined)).toBeUndefined();
    });

    it('should return undefined when a value is NaN', () => {
        expect(GeoAvg.operate(2, NaN)).toBeUndefined();
    });

    it('should average each currency key and keep a shared dimension', () => {
        expect(GeoAvg.operate(
            {value: {main: 2, usd: 4}, dimension: EDimensionId.Money},
            {value: {main: 8, usd: 16}, dimension: EDimensionId.Money}
        )).toEqual({value: {main: 4, usd: 8}, dimension: 'money', multiplier: 'none', precision: undefined});
    });

    it('should flag mixed dimensions as unknown', () => {
        expect(GeoAvg.operate(
            {value: {main: 2}, dimension: EDimensionId.Money},
            {value: {main: 8}, dimension: EDimensionId.Rate}
        )).toEqual({value: {main: 4}, dimension: 'unknown', multiplier: 'none', precision: undefined});
    });
});
