import {AAdditiveOperationsTemplate} from '../additive-operations.abstract';

export class Sum extends AAdditiveOperationsTemplate {
    protected static override __operateValues(...args: number[]): number | undefined {
        const defined = args.filter(x => x !== null && x !== undefined);
        if (defined.length === 0) {
            return undefined;
        }
        return defined.reduce((a, b) => a + b, 0);
    }
}
