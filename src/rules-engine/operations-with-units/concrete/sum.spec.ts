import {EDimensionId} from '../composites/dimensions';
import {EMultiplierId} from '../composites/multipliers';
import {Sum} from './sum';

describe('Sum', () => {
    it('should merge the original units of every operand', () => {
        expect(Sum.operate(
            {value: {eur: 1, usd: 2}, dimension: EDimensionId.Money, original_units: ['usd']},
            {value: {eur: 3, usd: 4}, dimension: EDimensionId.Money, original_units: ['usd']},
            {value: {eur: 5, jpy: 6}, dimension: EDimensionId.Money, original_units: ['jpy']}
        )).toEqual({value: {eur: 9}, dimension: 'money', multiplier: 'none', precision: undefined, original_units: ['jpy', 'usd']});
    });

    it('should keep original units instead of simplifying to a plain number', () => {
        expect(Sum.operate({value: 2, original_units: ['days']}, {value: 3, original_units: ['days']})).toEqual({
            value: 5, dimension: 'none', multiplier: 'none', precision: undefined, original_units: ['days']
        });
    });

    it('should add none to the original units when summing a unitless number', () => {
        expect(Sum.operate({value: {eur: 1, usd: 2}, dimension: EDimensionId.Money, original_units: ['usd']}, 3)).toEqual({
            value: {eur: 4, usd: 5}, dimension: 'unknown', multiplier: 'none', precision: undefined, original_units: ['none', 'usd']
        });
    });

    it('should keep the dimension, multiplier and original units of amounts summed with a zero', () => {
        expect(Sum.operate(
            {value: {eur: 1, inr: 100}, dimension: EDimensionId.Money, multiplier: EMultiplierId.Thousands, original_units: ['inr']}, 0
        )).toEqual({
            value: {eur: 1, inr: 100}, dimension: 'money', multiplier: 'thousands', precision: undefined, original_units: ['inr']
        });
    });

    it('should keep the dimension and multiplier of amounts summed with a zero amount in another unit', () => {
        expect(Sum.operate(
            {value: {eur: 1, inr: 100}, dimension: EDimensionId.Money, multiplier: EMultiplierId.Thousands, original_units: ['inr']},
            {value: 0, precision: 2}
        )).toEqual({
            value: {eur: 1, inr: 100}, dimension: 'money', multiplier: 'thousands', precision: undefined, original_units: ['inr']
        });
    });

    it('should keep the dimension of amounts summed with a missing value', () => {
        expect(Sum.operate({value: {eur: 1, usd: 2}, dimension: EDimensionId.Money, original_units: ['usd']}, undefined)).toEqual({
            value: {eur: 1, usd: 2}, dimension: 'money', multiplier: 'none', precision: undefined, original_units: ['usd']
        });
    });

    it('should still return a bare zero when the result is zero', () => {
        expect(Sum.operate({value: {eur: 2}, dimension: EDimensionId.Money, original_units: ['eur']},
            {value: {eur: -2}, dimension: EDimensionId.Money, original_units: ['eur']})).toBe(0);
    });

    it('should sum simple numbers', () => {
        expect(Sum.operate(1, 3, 3)).toBe(7);
        expect(Sum.operate(3, 4, 4)).toBe(11);
    });

    it('should sum with multi-currency, undefined, and dimension', () => {
        expect(Sum.operate(
            3, {value: {eur: 1, main: 2, unknown: 1}},
            {value: {eur: 1, main: 2, unknown: 1}},
            undefined,
            {value: {unknown: 2}, dimension: EDimensionId.Money},
            undefined
        )).toEqual({value: {unknown: 7}, dimension: 'unknown', multiplier: 'none', precision: undefined});
    });

    it('should sum multi-currency values with undefined entries', () => {
        expect(Sum.operate(
            {value: {usd: 2, main: 2, unknown: 2}},
            {value: {eur: 1, main: 2, unknown: 1}},
            {value: {eur: 1, main: 2, unknown: 1}},
            undefined,
            {value: {unknown: 2}, dimension: EDimensionId.Money},
            undefined
        )).toEqual({value: {unknown: 6}, dimension: 'unknown', multiplier: 'none', precision: undefined});
    });

    it('should sum with one dimension and undefined entries', () => {
        expect(Sum.operate(
            {value: {usd: 2, main: 2, unknown: 2}, dimension: EDimensionId.Money},
            {value: {eur: 1, main: 2, unknown: 1}},
            {value: {eur: 1, main: 2, unknown: 1}},
            undefined,
            {value: {unknown: 2}, dimension: EDimensionId.Money},
            undefined
        )).toEqual({value: {unknown: 6}, dimension: 'unknown', multiplier: 'none', precision: undefined});
    });

    it('should sum with all money dimensions', () => {
        expect(Sum.operate(
            {value: {usd: 2, main: 2, unknown: 2}, dimension: EDimensionId.Money},
            {value: {eur: 1, main: 2, unknown: 1}, dimension: EDimensionId.Money},
            {value: {eur: 1, main: 2, unknown: 1}, dimension: EDimensionId.Money},
            undefined,
            {value: {unknown: 2}, dimension: EDimensionId.Money},
            undefined
        )).toEqual({value: {unknown: 6}, dimension: 'money', multiplier: 'none', precision: undefined});
    });

    it('should sum with percent multiplier and multi-currency', () => {
        expect(Sum.operate(
            {value: 0.1, dimension: EDimensionId.None, multiplier: EMultiplierId.Percent},
            {value: {eur: 1, main: 2, unknown: 1}, dimension: EDimensionId.Money},
            {value: {eur: 1, main: 2, unknown: 1}, dimension: EDimensionId.Money},
            undefined,
            {value: {unknown: 2}, dimension: EDimensionId.Money},
            undefined
        )).toEqual({value: {unknown: 4.1}, dimension: 'unknown', multiplier: 'none', precision: undefined});
    });
});
