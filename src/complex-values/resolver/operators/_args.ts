import type {ITypedResolvedValue} from '../resolver.interface';
import {EResolverErrorCode, ResolverError} from '../resolver.interface';

/** Returns the positional operator argument, or throws INVALID_ARGS when the operation has too few arguments. */
export function argAt(args: readonly ITypedResolvedValue[], index: number): ITypedResolvedValue {
    const arg = args[index];
    if (arg === undefined) {
        throw new ResolverError(EResolverErrorCode.INVALID_ARGS, `Missing operator argument at position ${index}`);
    }
    return arg;
}
