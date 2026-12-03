import {EBaseTypes} from '../../complex-value.interface';
import type {ITypedResolvedValue} from '../resolver.interface';
import {toRange} from '../_range-arithmetic';

export function executeToRange(args: ITypedResolvedValue[]): ITypedResolvedValue {
    const values = args.map(a => a.value);
    const baseType = args[0]?.base_type ?? EBaseTypes.Numeric;
    return {value: toRange(values), base_type: baseType};
}
