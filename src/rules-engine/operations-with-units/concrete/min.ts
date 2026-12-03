import {AAdditiveOperationsTemplate} from '../additive-operations.abstract';
import {NumberUtils} from '../../../utils';

export class Min extends AAdditiveOperationsTemplate {
    protected static override __operateValues(...args: number[]): number | undefined {
        if (!args?.length || args.every(arg => NumberUtils.isNotFiniteNumber(arg))) {
            return undefined;
        }
        return Math.min(...args);
    }
}
