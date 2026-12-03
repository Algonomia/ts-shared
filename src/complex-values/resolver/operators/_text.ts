import {EBaseTypes} from '../../complex-value.interface';
import type {ITypedResolvedValue} from '../resolver.interface';

export function executeConcat(args: ITypedResolvedValue[]): ITypedResolvedValue {
    return {
        value: args.map(a => String(a.value)),
        base_type: EBaseTypes.String,
    };
}

export function executeConcatWhenTrue(args: ITypedResolvedValue[]): ITypedResolvedValue {
    const result: string[] = [];
    for (let i = 0; i + 1 < args.length; i += 2) {
        if (args[i]!.value === true) {
            result.push(String(args[i + 1]!.value));
        }
    }
    return {value: result, base_type: EBaseTypes.String};
}
