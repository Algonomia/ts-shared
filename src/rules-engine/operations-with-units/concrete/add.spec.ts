import {EDimensionId} from '../composites/dimensions';
import {EMultiplierId} from '../composites/multipliers';
import {Add} from './add';

describe('Add', () => {
    it('should add two simple numbers', () => {
        expect(Add.operate(1, 3)).toBe(4);
        expect(Add.operate(3, 4)).toBe(7);
    });

    it('should return undefined when both operands are undefined', () => {
        expect(Add.operate(undefined, undefined)).toBeUndefined();
    });

    it('should return x when only y is undefined', () => {
        expect(Add.operate(5, undefined)).toBe(5);
    });

    it('should return y when only x is undefined', () => {
        expect(Add.operate(undefined, 3)).toBe(3);
    });

    it('should add number with complex number (no dimension)', () => {
        expect(Add.operate(
            0.1,
            {value: 2, dimension: EDimensionId.None, multiplier: EMultiplierId.None, precision: undefined}
        )).toBe(2.1);
    });

    it('should preserve precision', () => {
        expect(Add.operate(
            0.1,
            {value: 2, dimension: EDimensionId.None, multiplier: EMultiplierId.None, precision: 1}
        )).toEqual({value: 2.1, dimension: 'none', multiplier: 'none', precision: 1});
    });

    it('should reconciliate same multipliers', () => {
        expect(Add.operate(
            {value: 2, dimension: EDimensionId.None, multiplier: 10, precision: undefined},
            {value: 2, dimension: EDimensionId.None, multiplier: 10, precision: undefined}
        )).toEqual({value: 4, dimension: 'none', multiplier: 10, precision: undefined});
    });

    it('should simplify when multipliers reconcile to none', () => {
        expect(Add.operate(
            {value: 2, dimension: EDimensionId.None, multiplier: 1, precision: undefined},
            {value: 2, dimension: EDimensionId.None, multiplier: 10, precision: undefined}
        )).toBe(4);
    });

    it('should handle mismatched dimensions as unknown', () => {
        expect(Add.operate(
            0.1,
            {value: 2, dimension: EDimensionId.Money, multiplier: 10, precision: undefined}
        )).toEqual({value: 2.1, dimension: 'unknown', multiplier: 'none', precision: undefined});
    });

    it('should add number with multi-currency value', () => {
        expect(Add.operate(
            3,
            {value: {eur: 1, main: 2, unknown: 1}}
        )).toEqual({value: {eur: 4, main: 5, unknown: 4}, dimension: 'none', multiplier: 'none', precision: undefined});
    });

    it('should add two multi-currency values (no dimension)', () => {
        expect(Add.operate(
            {value: {usd: 2, main: 2, unknown: 2}},
            {value: {eur: 1, main: 2, unknown: 1}}
        )).toEqual({value: {main: 4, unknown: 3}, dimension: 'none', multiplier: 'none', precision: undefined});
    });

    it('should add multi-currency with mismatched dimensions', () => {
        expect(Add.operate(
            {value: {usd: 2, main: 2, unknown: 2}, dimension: EDimensionId.Money},
            {value: {eur: 1, main: 2, unknown: 1}}
        )).toEqual({value: {main: 4, unknown: 3}, dimension: 'unknown', multiplier: 'none', precision: undefined});
    });

    it('should add multi-currency with same dimensions', () => {
        expect(Add.operate(
            {value: {usd: 2, main: 2, unknown: 2}, dimension: EDimensionId.Money},
            {value: {eur: 1, main: 2, unknown: 1}, dimension: EDimensionId.Money}
        )).toEqual({value: {main: 4, unknown: 3}, dimension: 'money', multiplier: 'none', precision: undefined});
    });

    it('should handle percent multiplier with multi-currency', () => {
        expect(Add.operate(
            {value: 0.1, dimension: EDimensionId.None, multiplier: EMultiplierId.Percent},
            {value: {eur: 1, main: 2, unknown: 1}, dimension: EDimensionId.Money}
        )).toEqual({value: {eur: 1.1, main: 2.1, unknown: 1.1}, dimension: 'unknown', multiplier: 'none', precision: undefined});
    });
});
