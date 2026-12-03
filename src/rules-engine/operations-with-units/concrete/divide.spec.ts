import {EDimensionId} from '../composites/dimensions';
import {EMultiplierId} from '../composites/multipliers';
import {Divide} from './divide';

describe('Divide', () => {
    it('should divide two simple numbers', () => {
        expect(Divide.operate(1, 3)).toBeCloseTo(0.3333333333333333);
        expect(Divide.operate(3, 4)).toBe(0.75);
    });

    it('should divide number by multi-currency value', () => {
        expect(Divide.operate(
            3, {value: {eur: 1, main: 2, unknown: 1}}
        )).toEqual({value: {eur: 3, main: 1.5, unknown: 3}, dimension: 'none', multiplier: 'none', precision: undefined});
    });

    it('should divide two multi-currency values (no dimension)', () => {
        expect(Divide.operate(
            {value: {usd: 2, main: 2, unknown: 2}},
            {value: {eur: 1, main: 2, unknown: 1}}
        )).toEqual({value: {main: 1, unknown: 2}, dimension: 'none', multiplier: 'none', precision: undefined});
    });

    it('should divide multi-currency with one dimension', () => {
        expect(Divide.operate(
            {value: {usd: 2, main: 2, unknown: 2}, dimension: EDimensionId.Money},
            {value: {eur: 1, main: 2, unknown: 1}}
        )).toEqual({value: {main: 1, unknown: 2}, dimension: 'money', multiplier: 'none', precision: undefined});
    });

    it('should divide multi-currency with same dimensions into a percentage (dimension cancels out)', () => {
        expect(Divide.operate(
            {value: {usd: 2, main: 2, unknown: 2}, dimension: EDimensionId.Money},
            {value: {eur: 1, main: 2, unknown: 1}, dimension: EDimensionId.Money}
        )).toEqual({value: {main: 1, unknown: 2}, dimension: 'none', multiplier: 'percent', precision: undefined});
    });

    it('should merge the original units of both operands', () => {
        expect(Divide.operate(
            {value: {eur: 3, usd: 6}, dimension: EDimensionId.Money, original_units: ['usd']},
            {value: {eur: 1, jpy: 100}, dimension: EDimensionId.Money, original_units: ['jpy']}
        )).toEqual({value: {eur: 3}, dimension: 'none', multiplier: 'percent', precision: undefined, original_units: ['jpy', 'usd']});
    });

    it('should give a percentage instead of the thousands multiplier when dividing two k-currency values', () => {
        expect(Divide.operate(
            {value: {eur: 2000}, dimension: EDimensionId.Money, multiplier: EMultiplierId.Thousands},
            {value: {eur: 4000}, dimension: EDimensionId.Money, multiplier: EMultiplierId.Thousands}
        )).toEqual({value: {eur: 0.5}, dimension: 'none', multiplier: 'percent', precision: undefined});
    });

    it('should divide two fte values into a percentage', () => {
        expect(Divide.operate(
            {value: 1, dimension: EDimensionId.Fte},
            {value: 4, dimension: EDimensionId.Fte}
        )).toEqual({value: 0.25, dimension: 'none', multiplier: 'percent', precision: undefined});
    });

    it('should divide two identical composite dimensions into a percentage', () => {
        const currencyPerFte = [{dimension_id: EDimensionId.Money, power: 1}, {dimension_id: EDimensionId.Fte, power: -1}];
        expect(Divide.operate(
            {value: 3, dimension: currencyPerFte},
            {value: 4, dimension: currencyPerFte}
        )).toEqual({value: 0.75, dimension: 'none', multiplier: 'percent', precision: undefined});
    });

    it('should reconcile multipliers as usual when dividing different dimensions', () => {
        expect(Divide.operate(
            {value: 1000, dimension: EDimensionId.Money, multiplier: EMultiplierId.Thousands},
            {value: 4, dimension: EDimensionId.Fte}
        )).toEqual({
            value: 250,
            dimension: ['money', {dimension_id: 'fte', power: -1}],
            multiplier: 'none',
            precision: undefined
        });
    });

    it('should reconcile multipliers as usual when dividing by a plain number', () => {
        expect(Divide.operate(
            {value: 1000, dimension: EDimensionId.Money, multiplier: EMultiplierId.Thousands},
            4
        )).toEqual({value: 250, dimension: 'money', multiplier: 'none', precision: undefined});
    });

    it('should not give a percentage when dividing two dimensionless values', () => {
        expect(Divide.operate(
            {value: 3, dimension: EDimensionId.None, multiplier: EMultiplierId.Thousands},
            {value: 4, dimension: EDimensionId.None, multiplier: EMultiplierId.Thousands}
        )).toEqual({value: 0.75, dimension: 'none', multiplier: 'thousands', precision: undefined});
    });

    it('should not give a percentage when dividing two unknown dimensions', () => {
        expect(Divide.operate(
            {value: 3, dimension: EDimensionId.Unknown},
            {value: 4, dimension: EDimensionId.Unknown}
        )).toBe(0.75);
    });

    it('should handle percent multiplier with multi-currency', () => {
        expect(Divide.operate(
            {value: 0.1, dimension: EDimensionId.None, multiplier: EMultiplierId.Percent},
            {value: {eur: 1, main: 2, unknown: 1}, dimension: EDimensionId.Money}
        )).toEqual({value: {eur: 0.1, main: 0.05, unknown: 0.1}, dimension: {dimension_id: 'money', power: -1}, multiplier: 'none', precision: undefined});
    });
});
