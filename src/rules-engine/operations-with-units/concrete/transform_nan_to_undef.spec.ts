import {TransformNaNToUndefined} from './transform_nan_to_undef';

describe('TransformNaNToUndefined', () => {
    it('should return the number if finite', () => {
        expect(TransformNaNToUndefined.operate(5)).toBe(5);
        expect(TransformNaNToUndefined.operate(0)).toBe(0);
        expect(TransformNaNToUndefined.operate(-3)).toBe(-3);
    });

    it('should return undefined for NaN', () => {
        expect(TransformNaNToUndefined.operate(NaN)).toBeUndefined();
    });

    it('should return undefined for undefined input', () => {
        expect(TransformNaNToUndefined.operate(undefined)).toBeUndefined();
    });
});
