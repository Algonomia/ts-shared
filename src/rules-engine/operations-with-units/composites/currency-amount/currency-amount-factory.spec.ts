import {EDimensionId} from '../dimensions';
import {EMultiplierId} from '../multipliers';
import {CurrencyAmountFactory} from './currency-amount-factory';

describe('CurrencyAmountFactory.create', () => {
    const factory = new CurrencyAmountFactory('EUR');

    it('should store the main and local readings of a foreign amount', () => {
        expect(factory.create({value: 100, currency: 'USD', rateToMain: 0.5, multiplier: 1000, precision: 2})).toEqual({
            value: {eur: 50, usd: 100}, dimension: EDimensionId.Money, multiplier: 1000, precision: 2, original_units: ['usd']
        });
    });

    it('should store a main currency amount once, without converting it', () => {
        expect(factory.create({value: 100, currency: 'EUR', rateToMain: NaN})).toEqual({
            value: {eur: 100}, dimension: EDimensionId.Money, multiplier: EMultiplierId.None, precision: undefined, original_units: ['eur']
        });
    });

    it('should keep only the main reading and no original unit when the currency is empty', () => {
        const amount = factory.create({value: 100, currency: '', rateToMain: 2});
        expect(amount?.value).toEqual({eur: 200});
        expect(amount?.original_units).toBeUndefined();
    });

    it('should return undefined for a non finite amount', () => {
        expect(factory.create({value: NaN, currency: 'USD', rateToMain: 1})).toBeUndefined();
    });

    it('should throw for a non finite rate on a foreign amount', () => {
        expect(() => factory.create({value: 1, currency: 'USD', rateToMain: NaN})).toThrow(RangeError);
    });
});
