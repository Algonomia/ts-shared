import {EDimensionId} from '../dimensions';
import {EMultiplierId} from '../multipliers';
import type {IComplexNumber} from '../values';
import {CurrencyAmountFactory} from '../currency-amount';
import {Divide} from '../../concrete/divide';
import {Multiply} from '../../concrete/multiply';
import {Sum} from '../../concrete/sum';
import {ComplexNumberDisplay, ECurrencyDisplayMode} from './complex-number-display';

const factory = new CurrencyAmountFactory('EUR');
const display = new ComplexNumberDisplay('EUR');

function usd(value: number): IComplexNumber {
    return factory.create({value: value, currency: 'USD', rateToMain: 0.5})!;
}

function jpy(value: number): IComplexNumber {
    return factory.create({value: value, currency: 'JPY', rateToMain: 0.01})!;
}

function eur(value: number): IComplexNumber {
    return factory.create({value: value, currency: 'EUR', rateToMain: 1})!;
}

describe('ComplexNumberDisplay.project', () => {
    it('should display the single original unit in local mode', () => {
        expect(display.project(Sum.operate(usd(100), usd(200)), ECurrencyDisplayMode.Local)).toEqual({
            value: 300, unit: 'usd', multiplier: EMultiplierId.None, precision: undefined, isMixed: false
        });
    });

    it('should display main and flag the value as mixed when original units differ', () => {
        expect(display.project(Sum.operate(usd(100), jpy(1000)), ECurrencyDisplayMode.Local)).toEqual({
            value: 60, unit: 'eur', multiplier: EMultiplierId.None, precision: undefined, isMixed: true
        });
    });

    it('should flag main currency data mixed with a foreign currency', () => {
        expect(display.project(Sum.operate(usd(100), eur(10)), ECurrencyDisplayMode.Local)).toEqual({
            value: 60, unit: 'eur', multiplier: EMultiplierId.None, precision: undefined, isMixed: true
        });
    });

    it('should display main currency data as main in local mode without flagging it', () => {
        expect(display.project(Sum.operate(eur(10), eur(5)), ECurrencyDisplayMode.Local)).toEqual({
            value: 15, unit: 'eur', multiplier: EMultiplierId.None, precision: undefined, isMixed: false
        });
    });

    it('should display the main reading in main mode', () => {
        expect(display.project(usd(100), ECurrencyDisplayMode.Main)).toEqual({
            value: 50, unit: 'eur', multiplier: EMultiplierId.None, precision: undefined, isMixed: false
        });
    });

    it('should fall back to main in local mode when the single original unit is not a key', () => {
        const converted: IComplexNumber = {value: {eur: 8}, dimension: EDimensionId.Money, original_units: ['usd']};
        expect(display.project(converted, ECurrencyDisplayMode.Local)?.unit).toBe('eur');
    });

    it('should fall back to any available key in local mode when main is missing', () => {
        const foreignOnly: IComplexNumber = {value: {gbp: 4}, dimension: EDimensionId.Money, original_units: ['gbp', 'usd']};
        expect(display.project(foreignOnly, ECurrencyDisplayMode.Local)).toEqual({
            value: 4, unit: 'gbp', multiplier: EMultiplierId.None, precision: undefined, isMixed: true
        });
    });

    it('should return undefined in main mode when main is missing', () => {
        const foreignOnly: IComplexNumber = {value: {usd: 4}, dimension: EDimensionId.Money, original_units: ['usd']};
        expect(display.project(foreignOnly, ECurrencyDisplayMode.Main)).toBeUndefined();
    });

    it('should show a currency ratio as a unitless percentage', () => {
        expect(display.project(Divide.operate(usd(100), usd(50)), ECurrencyDisplayMode.Local)).toEqual({
            value: 2, unit: '', multiplier: EMultiplierId.Percent, precision: undefined, isMixed: false
        });
    });

    it('should display unknown for a squared currency', () => {
        expect(display.project(Multiply.operate(usd(2), usd(3)), ECurrencyDisplayMode.Local)?.unit).toBe('¤');
    });

    it('should leave the percent sign to the multiplier for a rate', () => {
        expect(display.project({value: {eur: 0.2}, dimension: EDimensionId.Rate}, ECurrencyDisplayMode.Main)?.unit).toBe('');
    });

    it('should project a percentage in both modes', () => {
        const percentage = {value: 0.15, multiplier: EMultiplierId.Percent};
        const expected = {value: 0.15, unit: '', multiplier: EMultiplierId.Percent, precision: undefined, isMixed: false};
        expect(display.project(percentage, ECurrencyDisplayMode.Local)).toEqual(expected);
        expect(display.project(percentage, ECurrencyDisplayMode.Main)).toEqual(expected);
    });

    it('should project a sum of percentages', () => {
        const total = Sum.operate({value: 0.1, multiplier: EMultiplierId.Percent}, {value: 0.25, multiplier: EMultiplierId.Percent});
        expect(display.project(total, ECurrencyDisplayMode.Main)).toEqual({
            value: 0.35, unit: '', multiplier: EMultiplierId.Percent, precision: undefined, isMixed: false
        });
    });

    it('should project fte with its dimension unit', () => {
        expect(display.project({value: 3, dimension: EDimensionId.Fte}, ECurrencyDisplayMode.Main)?.unit).toBe('fte');
    });

    it('should project an arbitrary unit carried by original units', () => {
        const days: IComplexNumber = {value: 5, dimension: EDimensionId.Unknown, original_units: ['days']};
        expect(display.project(Sum.operate(days, days), ECurrencyDisplayMode.Main)).toEqual({
            value: 10, unit: 'days', multiplier: EMultiplierId.None, precision: undefined, isMixed: false
        });
    });

    it('should display an amount mixed with a plain number as unknown in its local currency in local mode', () => {
        expect(display.project(Sum.operate(usd(100), 10), ECurrencyDisplayMode.Local)).toEqual({
            value: 110, unit: '¤', multiplier: EMultiplierId.None, precision: undefined, isMixed: false
        });
    });

    it('should display an amount mixed with a plain number as unknown in main mode', () => {
        expect(display.project(Sum.operate(usd(100), 10), ECurrencyDisplayMode.Main)).toEqual({
            value: 60, unit: '¤', multiplier: EMultiplierId.None, precision: undefined, isMixed: false
        });
    });

    it('should display a plain number without unit', () => {
        expect(display.project(4, ECurrencyDisplayMode.Local)).toEqual({
            value: 4, unit: '', multiplier: EMultiplierId.None, precision: undefined, isMixed: false
        });
    });

    it('should return undefined for undefined or non finite numbers', () => {
        expect(display.project(undefined, ECurrencyDisplayMode.Local)).toBeUndefined();
        expect(display.project(NaN, ECurrencyDisplayMode.Local)).toBeUndefined();
    });
});

describe('ComplexNumberDisplay.projectAll', () => {
    it('should keep each unit when every point shares the same unit', () => {
        expect(display.projectAll([usd(1), usd(2)], ECurrencyDisplayMode.Local).map(p => p?.unit)).toEqual(['usd', 'usd']);
    });

    it('should switch every point to unknown as soon as units differ', () => {
        expect(display.projectAll([usd(100), eur(10)], ECurrencyDisplayMode.Local)).toEqual([
            {value: 100, unit: '¤', multiplier: EMultiplierId.None, precision: undefined, isMixed: false},
            {value: 10, unit: '¤', multiplier: EMultiplierId.None, precision: undefined, isMixed: false}
        ]);
    });

    it('should keep the main currency for every point in main mode', () => {
        expect(display.projectAll([usd(100), eur(10)], ECurrencyDisplayMode.Main).map(p => p?.unit)).toEqual(['eur', 'eur']);
    });

    it('should ignore unitless and missing points when comparing units', () => {
        expect(display.projectAll([usd(1), 0, undefined], ECurrencyDisplayMode.Local).map(p => p?.unit)).toEqual(['usd', '', undefined]);
    });
});

describe('ComplexNumberDisplay.format', () => {
    function displayable(value: number, unit: string, multiplier: number | EMultiplierId, precision?: number) {
        return {value: value, unit: unit, multiplier: multiplier, precision: precision, isMixed: false};
    }

    it('should divide by the multiplier, round and append the currency symbol', () => {
        expect(display.format(displayable(1234567, 'eur', 1000, 1), 'en-US')).toBe('1,234.6 k€');
    });

    it('should use the symbol of any known currency', () => {
        expect(display.format(displayable(2000, 'usd', 1000), 'en-US')).toBe('2 k$');
    });

    it('should join prefix and unit with a dash when the unit has no symbol', () => {
        expect(display.format(displayable(3000, 'fte', 1000), 'en-US')).toBe('3 k-fte');
    });

    it('should glue the prefix to the unknown unit symbol', () => {
        expect(display.format(displayable(5e6, '¤', EMultiplierId.Millions), 'en-US')).toBe('5 M¤');
    });

    it('should show a percent multiplier as percent', () => {
        expect(display.format(displayable(0.1, '', EMultiplierId.Percent), 'en-US')).toBe('10 %');
    });

    it('should show a negative percentage', () => {
        expect(display.format(displayable(-0.2, '', EMultiplierId.Percent), 'en-US')).toBe('-20 %');
    });

    it('should show the ratio of two k-currency amounts as a percentage', () => {
        const ratio = Divide.operate(
            factory.create({value: 2e6, currency: 'EUR', rateToMain: 1, multiplier: 1000}),
            factory.create({value: 4e6, currency: 'EUR', rateToMain: 1, multiplier: 1000})
        );
        expect(display.format(display.project(ratio, ECurrencyDisplayMode.Main), 'en-US')).toBe('50 %');
    });

    it('should keep the currency multiplier when applying a percentage to a k-currency amount', () => {
        const tax = Multiply.operate(
            {value: 0.25, multiplier: EMultiplierId.Percent},
            factory.create({value: 1e6, currency: 'EUR', rateToMain: 1, multiplier: 1000})
        );
        expect(display.format(display.project(tax, ECurrencyDisplayMode.Main), 'en-US')).toBe('250 k€');
    });

    it('should omit the suffix for a plain number', () => {
        expect(display.format(displayable(12, '', EMultiplierId.None), 'en-US')).toBe('12');
    });

    it('should return an empty string for missing or non finite values', () => {
        expect(display.format(undefined)).toBe('');
        expect(display.format(displayable(NaN, 'eur', 1))).toBe('');
    });
});
