import {AAdditiveOperationsTemplate} from '../additive-operations.abstract';
import {NumberUtils} from '../../../utils';

export class Subtract extends AAdditiveOperationsTemplate {
    protected static override __operateValues(x: number, y: number): number | undefined {
        const isXFinite = NumberUtils.isFiniteNumber(x);
        const isYFinite = NumberUtils.isFiniteNumber(y);
        if (!isXFinite && !isYFinite) {
            return undefined;
        } else if (isXFinite && !isYFinite) {
            return x;
        } else if (!isXFinite && isYFinite) {
            return -y;
        }
        return x - y;
    }
}
