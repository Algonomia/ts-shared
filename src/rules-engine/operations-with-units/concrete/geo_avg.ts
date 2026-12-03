import {AAdditiveOperationsTemplate} from '../additive-operations.abstract';
import {NullUndefinedUtils, NumberUtils} from '../../../utils';

export class GeoAvg extends AAdditiveOperationsTemplate {
    protected static override __operateValues(...args: number[]): number | undefined {
        const defined = args.filter(x => !NullUndefinedUtils.isNullOrUndefined(x));
        if (defined.length === 0) {
            return undefined;
        }
        if (defined.some(x => NumberUtils.isNotFiniteNumber(x))) {
            return undefined;
        }
        const product = defined.reduce((x, y) => x * y);
        return Math.pow(Math.abs(product), 1 / defined.length) * Math.sign(product);
    }
}
