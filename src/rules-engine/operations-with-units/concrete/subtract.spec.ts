import {EDimensionId} from '../composites/dimensions';
import {EMultiplierId} from '../composites/multipliers';
import {Subtract} from './subtract';

describe('Subtract', () => {
    it('should subtract two simple numbers', () => {
        expect(Subtract.operate(1, 3)).toBe(-2);
        expect(Subtract.operate(3, 4)).toBe(-1);
    });

    it('should return undefined when both operands are undefined', () => {
        expect(Subtract.operate(undefined, undefined)).toBeUndefined();
    });

    it('should return x when only y is undefined', () => {
        expect(Subtract.operate(5, undefined)).toBe(5);
    });

    it('should return negated y when only x is undefined', () => {
        expect(Subtract.operate(undefined, 3)).toBe(-3);
    });

    it('should subtract number with complex number (no dimension)', () => {
        expect(Subtract.operate(
            0.1,
            {value: 2, dimension: EDimensionId.None, multiplier: EMultiplierId.None, precision: undefined}
        )).toBe(-1.9);
    });

    it('should preserve precision', () => {
        expect(Subtract.operate(
            0.1,
            {value: 2, dimension: EDimensionId.None, multiplier: EMultiplierId.None, precision: 1}
        )).toEqual({value: -1.9, dimension: 'none', multiplier: 'none', precision: 1});
    });

    it('should reconciliate same multipliers', () => {
        expect(Subtract.operate(
            {value: 5, dimension: EDimensionId.None, multiplier: 10, precision: undefined},
            {value: 2, dimension: EDimensionId.None, multiplier: 10, precision: undefined}
        )).toEqual({value: 3, dimension: 'none', multiplier: 10, precision: undefined});
    });

    it('should simplify when multipliers reconcile to none', () => {
        expect(Subtract.operate(
            {value: 5, dimension: EDimensionId.None, multiplier: 1, precision: undefined},
            {value: 2, dimension: EDimensionId.None, multiplier: 10, precision: undefined}
        )).toBe(3);
    });

    it('should handle mismatched dimensions as unknown', () => {
        expect(Subtract.operate(
            0.1,
            {value: 2, dimension: EDimensionId.Money, multiplier: 10, precision: undefined}
        )).toEqual({value: -1.9, dimension: 'unknown', multiplier: 'none', precision: undefined});
    });

    it('should subtract number with multi-currency value', () => {
        expect(Subtract.operate(
            3,
            {value: {eur: 1, main: 2, unknown: 1}}
        )).toEqual({value: {eur: 2, main: 1, unknown: 2}, dimension: 'none', multiplier: 'none', precision: undefined});
    });

    it('should subtract two multi-currency values (no dimension)', () => {
        expect(Subtract.operate(
            {value: {usd: 2, main: 2, unknown: 2}},
            {value: {eur: 1, main: 2, unknown: 1}}
        )).toEqual({value: {main: 0, unknown: 1}, dimension: 'none', multiplier: 'none', precision: undefined});
    });

    it('should subtract multi-currency with mismatched dimensions', () => {
        expect(Subtract.operate(
            {value: {usd: 2, main: 2, unknown: 2}, dimension: EDimensionId.Money},
            {value: {eur: 1, main: 2, unknown: 1}}
        )).toEqual({value: {main: 0, unknown: 1}, dimension: 'unknown', multiplier: 'none', precision: undefined});
    });

    it('should subtract multi-currency with same dimensions', () => {
        expect(Subtract.operate(
            {value: {usd: 2, main: 2, unknown: 2}, dimension: EDimensionId.Money},
            {value: {eur: 1, main: 2, unknown: 1}, dimension: EDimensionId.Money}
        )).toEqual({value: {main: 0, unknown: 1}, dimension: 'money', multiplier: 'none', precision: undefined});
    });

    it('should handle percent multiplier with multi-currency', () => {
        expect(Subtract.operate(
            {value: 0.1, dimension: EDimensionId.None, multiplier: EMultiplierId.Percent},
            {value: {eur: 1, main: 2, unknown: 1}, dimension: EDimensionId.Money}
        )).toEqual({value: {eur: -0.9, main: -1.9, unknown: -0.9}, dimension: 'unknown', multiplier: 'none', precision: undefined});
    });
});
