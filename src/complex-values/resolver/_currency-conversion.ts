import type {IComplexNumber} from '../../rules-engine/operations-with-units';
import { EDimensionId} from '../../rules-engine/operations-with-units';
import type {IConversionEntry, TConversionType} from './resolver.interface';
import { EResolverErrorCode, ResolverError} from './resolver.interface';

function _conversionKey(currency: string, yearsAgo: number, conversionType: TConversionType): string {
    return `${currency.toUpperCase()}|${yearsAgo}|${conversionType}`;
}

export function buildConversionIndex(table: IConversionEntry[]): Map<string, number> {
    const index = new Map<string, number>();
    for (const entry of table) {
        index.set(_conversionKey(entry.from_currency, entry.years_ago, entry.conversion_type), entry.rate);
    }
    return index;
}

export function lookupRate(
    index: Map<string, number>,
    currency: string,
    yearsAgo: number,
    conversionType: TConversionType
): number {
    const key = _conversionKey(currency, yearsAgo, conversionType);
    const rate = index.get(key);
    if (rate === undefined) {
        throw new ResolverError(
            EResolverErrorCode.MISSING_RATE,
            `No conversion rate found for ${currency} (years_ago=${yearsAgo}, type=${conversionType})`
        );
    }
    return rate;
}

export function convertConstantToCurrency(
    value: number,
    unit: string,
    index: Map<string, number>,
    conversionType: TConversionType = 'accrued'
): IComplexNumber {
    const rate = lookupRate(index, unit, 0, conversionType);
    return {
        value: {main: value * rate, [unit.toLowerCase()]: value},
        dimension: EDimensionId.Money,
    };
}
