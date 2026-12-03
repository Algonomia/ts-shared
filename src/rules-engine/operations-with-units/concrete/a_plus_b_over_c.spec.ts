import {EDimensionId} from '../composites/dimensions';
import {EMultiplierId} from '../composites/multipliers';
import {AplusBdivC} from './a_plus_b_over_c';

describe('AplusBdivC', () => {
    it('should compute (a + b) / c with simple numbers', () => {
        expect(AplusBdivC.operate(1, 3, 3)).toBeCloseTo(1.3333333333333333);
        expect(AplusBdivC.operate(3, 4, 4)).toBe(1.75);
    });

    it('should compute with multi-currency values', () => {
        expect(AplusBdivC.operate(
            3, {value: {eur: 1, main: 2, unknown: 1}}, {value: {eur: 1, main: 2, unknown: 1}}
        )).toEqual({value: {eur: 4, main: 2.5, unknown: 4}, dimension: 'none', multiplier: 'none', precision: undefined});
    });

    it('should compute with two multi-currency values (no dimension)', () => {
        expect(AplusBdivC.operate(
            {value: {usd: 2, main: 2, unknown: 2}},
            {value: {eur: 1, main: 2, unknown: 1}},
            {value: {eur: 1, main: 2, unknown: 1}}
        )).toEqual({value: {main: 2, unknown: 3}, dimension: 'none', multiplier: 'none', precision: undefined});
    });

    it('should compute with mismatched dimensions', () => {
        expect(AplusBdivC.operate(
            {value: {usd: 2, main: 2, unknown: 2}, dimension: EDimensionId.Money},
            {value: {eur: 1, main: 2, unknown: 1}},
            {value: {eur: 1, main: 2, unknown: 1}}
        )).toEqual({value: {main: 2, unknown: 3}, dimension: 'unknown', multiplier: 'none', precision: undefined});
    });

    it('should compute with same dimensions into a percentage (dimension cancels out)', () => {
        expect(AplusBdivC.operate(
            {value: {usd: 2, main: 2, unknown: 2}, dimension: EDimensionId.Money},
            {value: {eur: 1, main: 2, unknown: 1}, dimension: EDimensionId.Money},
            {value: {eur: 1, main: 2, unknown: 1}, dimension: EDimensionId.Money}
        )).toEqual({value: {main: 2, unknown: 3}, dimension: 'none', multiplier: 'percent', precision: undefined});
    });

    it('should handle percent multiplier with multi-currency', () => {
        expect(AplusBdivC.operate(
            {value: 0.1, dimension: EDimensionId.None, multiplier: EMultiplierId.Percent},
            {value: {eur: 1, main: 2, unknown: 1}, dimension: EDimensionId.Money},
            {value: {eur: 1, main: 2, unknown: 1}, dimension: EDimensionId.Money}
        )).toEqual({value: {eur: 1.1, main: 1.05, unknown: 1.1}, dimension: ['unknown', {dimension_id: 'money', power: -1}], multiplier: 'none', precision: undefined});
    });
});
