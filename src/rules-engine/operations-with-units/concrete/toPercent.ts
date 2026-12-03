import {EMultiplierId} from '../composites/multipliers';
import {AOperations} from '../operations.abstract';
import type { TNumber } from '../composites/values';

export class ToPercent extends AOperations { // 0.1 ---> 10%
    static override operate(x: TNumber): TNumber {
        if (x === undefined) {
            return undefined;
        } else if (typeof x === 'number') {
            return {value: x, multiplier: EMultiplierId.Percent};
        } else {
            return {...x, multiplier: EMultiplierId.Percent};
        }
    }
}
