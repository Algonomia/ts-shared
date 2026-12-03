import {EDimensionId} from '../composites/dimensions';
import {EMultiplierId} from '../composites/multipliers';
import {Multiply} from './multiply';

describe('Multiply', () => {
    it('should multiply two simple numbers', () => {
        expect(Multiply.operate(1, 3)).toBe(3);
        expect(Multiply.operate(3, 4)).toBe(12);
    });

    it('should multiply number with multi-currency value', () => {
        expect(Multiply.operate(
            3, {value: {eur: 1, main: 2, unknown: 1}}
        )).toEqual({value: {eur: 3, main: 6, unknown: 3}, dimension: 'none', multiplier: 'none', precision: undefined});
    });

    it('should multiply two multi-currency values (no dimension)', () => {
        expect(Multiply.operate(
            {value: {usd: 2, main: 2, unknown: 2}},
            {value: {eur: 1, main: 2, unknown: 1}}
        )).toEqual({value: {main: 4, unknown: 2}, dimension: 'none', multiplier: 'none', precision: undefined});
    });

    it('should multiply multi-currency with one dimension', () => {
        expect(Multiply.operate(
            {value: {usd: 2, main: 2, unknown: 2}, dimension: EDimensionId.Money},
            {value: {eur: 1, main: 2, unknown: 1}}
        )).toEqual({value: {main: 4, unknown: 2}, dimension: 'money', multiplier: 'none', precision: undefined});
    });

    it('should multiply multi-currency with same dimensions (power 2)', () => {
        expect(Multiply.operate(
            {value: {usd: 2, main: 2, unknown: 2}, dimension: EDimensionId.Money},
            {value: {eur: 1, main: 2, unknown: 1}, dimension: EDimensionId.Money}
        )).toEqual({value: {main: 4, unknown: 2}, dimension: {dimension_id: 'money', power: 2}, multiplier: 'none', precision: undefined});
    });

    it('should handle percent multiplier with multi-currency', () => {
        expect(Multiply.operate(
            {value: 0.1, dimension: EDimensionId.None, multiplier: EMultiplierId.Percent},
            {value: {eur: 1, main: 2, unknown: 1}, dimension: EDimensionId.Money}
        )).toEqual({value: {eur: 0.1, main: 0.2, unknown: 0.1}, dimension: 'money', multiplier: 'none', precision: undefined});
    });
});
