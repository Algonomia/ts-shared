import {ArrayUtils} from '../../../../utils';
import {NullUndefinedUtils} from '../../../../utils';

export interface IMultiplier {
    code: string;
    multiplier: number;
    name?: string;
}

export enum EMultiplierId {None = 'none', Percent = 'percent', Thousands = 'thousands', Millions = 'millions', Billions = 'billions'}
export type TAnyMultiplier = EMultiplierId | number;

export class MultipliersUtils {
    private static readonly RECONCILIATION_MULTIPLIERS: IMultiplier[] = [
        {code: EMultiplierId.None, multiplier: 1, name: 'none'},
        {code: EMultiplierId.Thousands, multiplier: 1000, name: 'thousands'},
        {code: EMultiplierId.Millions, multiplier: 1000000, name: 'millions'},
        {code: EMultiplierId.Billions, multiplier: 1000000000, name: 'billions'},
    ];

    static isNone(multiplier: TAnyMultiplier) {
        return NullUndefinedUtils.isNullOrUndefined(multiplier) || multiplier === EMultiplierId.None || multiplier === 1;
    }

    static reconciliateMultipliers(multipliers: TAnyMultiplier[]): TAnyMultiplier {
        const filteredMultiplier: TAnyMultiplier[] = ArrayUtils.uniques(multipliers?.filter(x => !!x) ?? []);
        if (filteredMultiplier.length === 0) {
            return EMultiplierId.None;
        } else if (filteredMultiplier.length === 1) {
            return filteredMultiplier[0]!;
        }
        let minMultiplierValue = Infinity;
        let minEMultiplierId: EMultiplierId = EMultiplierId.None;
        for (const multiplier of multipliers) {
            const found = this.RECONCILIATION_MULTIPLIERS.find(m => m.code === multiplier || m.multiplier === multiplier);
            if (!found) {
                continue;
            }
            if (found.multiplier < minMultiplierValue) {
                minMultiplierValue = found.multiplier;
                minEMultiplierId = found.code as EMultiplierId;
            }
        }
        return minEMultiplierId;
    }
}
