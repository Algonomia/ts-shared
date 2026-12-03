import {EBaseTypes} from '../../complex-value.interface';
import type {ITypedResolvedValue} from '../resolver.interface';
import {argAt} from './_args';
import {extractMainNumeric} from '../_value-utils';

export function executeAnd(args: ITypedResolvedValue[]): ITypedResolvedValue {
    return {value: args.every(a => !!a.value), base_type: EBaseTypes.Boolean};
}

export function executeOr(args: ITypedResolvedValue[]): ITypedResolvedValue {
    return {value: args.some(a => !!a.value), base_type: EBaseTypes.Boolean};
}

export function executeNot(args: ITypedResolvedValue[]): ITypedResolvedValue {
    return {value: !argAt(args, 0).value, base_type: EBaseTypes.Boolean};
}

export function executeIsTrue(args: ITypedResolvedValue[]): ITypedResolvedValue {
    return {value: !!argAt(args, 0).value, base_type: EBaseTypes.Boolean};
}

export function executeGt(args: ITypedResolvedValue[]): ITypedResolvedValue {
    return {value: extractMainNumeric(argAt(args, 0).value) > extractMainNumeric(argAt(args, 1).value), base_type: EBaseTypes.Boolean};
}

export function executeGte(args: ITypedResolvedValue[]): ITypedResolvedValue {
    return {value: extractMainNumeric(argAt(args, 0).value) >= extractMainNumeric(argAt(args, 1).value), base_type: EBaseTypes.Boolean};
}

export function executeLt(args: ITypedResolvedValue[]): ITypedResolvedValue {
    return {value: extractMainNumeric(argAt(args, 0).value) < extractMainNumeric(argAt(args, 1).value), base_type: EBaseTypes.Boolean};
}

export function executeLte(args: ITypedResolvedValue[]): ITypedResolvedValue {
    return {value: extractMainNumeric(argAt(args, 0).value) <= extractMainNumeric(argAt(args, 1).value), base_type: EBaseTypes.Boolean};
}

export function executeEq(args: ITypedResolvedValue[]): ITypedResolvedValue {
    const a = argAt(args, 0);
    const b = argAt(args, 1);

    if (a.base_type === EBaseTypes.String || b.base_type === EBaseTypes.String) {
        return {value: String(a.value) === String(b.value), base_type: EBaseTypes.Boolean};
    }
    if (a.base_type === EBaseTypes.Boolean || b.base_type === EBaseTypes.Boolean) {
        return {value: !!a.value === !!b.value, base_type: EBaseTypes.Boolean};
    }

    return {value: extractMainNumeric(a.value) === extractMainNumeric(b.value), base_type: EBaseTypes.Boolean};
}
