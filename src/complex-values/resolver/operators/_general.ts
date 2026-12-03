import type {ITypedResolvedValue} from '../resolver.interface';
import {argAt} from './_args';

export function executeIdentity(args: ITypedResolvedValue[]): ITypedResolvedValue {
    return argAt(args, 0);
}
