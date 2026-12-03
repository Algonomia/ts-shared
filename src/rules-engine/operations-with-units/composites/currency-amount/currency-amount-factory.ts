import {EDimensionId} from '../dimensions';
import type { TAnyMultiplier} from '../multipliers';
import {EMultiplierId} from '../multipliers';
import type {IComplexNumber} from '../values';
import {NumberUtils} from '../../../../utils';

export interface ICurrencyAmount {
    value: number;
    currency: string;
    rateToMain: number;
    multiplier?: TAnyMultiplier;
    precision?: number;
}

export class CurrencyAmountFactory {
    private readonly _mainCurrency: string;

    constructor(mainCurrency: string) {
        this._mainCurrency = mainCurrency.toLowerCase();
    }

    create(amount: ICurrencyAmount): IComplexNumber | undefined {
        if (NumberUtils.isNotFiniteNumber(amount.value)) {
            return undefined;
        }
        const currency = amount.currency.toLowerCase();
        const value: Record<string, number> = {};
        if (currency === this._mainCurrency) {
            value[this._mainCurrency] = amount.value;
        } else {
            if (NumberUtils.isNotFiniteNumber(amount.rateToMain)) {
                throw new RangeError(`CurrencyAmountFactory.create: rate to main currency must be a finite number, got ${amount.rateToMain}`);
            }
            value[this._mainCurrency] = amount.value * amount.rateToMain;
            if (currency) {
                value[currency] = amount.value;
            }
        }
        const result: IComplexNumber = {
            value: value,
            dimension: EDimensionId.Money,
            multiplier: amount.multiplier ?? EMultiplierId.None,
            precision: amount.precision
        };
        if (currency) {
            result.original_units = [currency];
        }
        return result;
    }
}
