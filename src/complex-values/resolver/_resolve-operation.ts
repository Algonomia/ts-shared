import type {TComplexValue, IOperationValue} from '../complex-value.interface';
import {EOperatorId} from '../operators/operators';
import type {
    IResolverEnv, ITypedResolvedValue} from './resolver.interface';
import {
    EResolverErrorCode, ResolverError
} from './resolver.interface';
import {OPERATOR_DISPATCH, SHORT_CIRCUIT_OPERATORS} from './operators/_operator-dispatch';
import {isRange, applyWithRanges} from './_range-arithmetic';

export type TResolveNodeFn = (node: TComplexValue, env: IResolverEnv) => ITypedResolvedValue;

export function resolveOperation(
    node: IOperationValue,
    env: IResolverEnv,
    resolveNode: TResolveNodeFn
): ITypedResolvedValue {
    const operatorId = node.operator_id as EOperatorId;
    const operatorFn = OPERATOR_DISPATCH[operatorId];
    if (!operatorFn) {
        throw new ResolverError(
            EResolverErrorCode.UNKNOWN_OPERATOR,
            `Unknown operator: "${node.operator_id}"`
        );
    }

    if (SHORT_CIRCUIT_OPERATORS.has(operatorId)) {
        return _resolveShortCircuit(operatorId, node.args, env, resolveNode);
    }

    const resolvedArgs = node.args.map(arg => resolveNode(arg, env));

    if (resolvedArgs.some(a => isRange(a.value)) && operatorId !== EOperatorId.TO_RANGE) {
        const rangeResult = applyWithRanges(
            (...vals) => {
                const wrappedArgs = vals.map((v, i) => ({
                    value: v,
                    base_type: resolvedArgs[i]!.base_type,
                } as ITypedResolvedValue));
                return operatorFn(wrappedArgs).value;
            },
            resolvedArgs.map(a => a.value)
        );
        return {value: rangeResult, base_type: resolvedArgs[0]!.base_type};
    }

    return operatorFn(resolvedArgs);
}

function _resolveShortCircuit(
    operatorId: EOperatorId,
    args: TComplexValue[],
    env: IResolverEnv,
    resolveNode: TResolveNodeFn
): ITypedResolvedValue {
    if (operatorId === EOperatorId.IF) {
        return _resolveIf(args, env, resolveNode);
    }
    throw new ResolverError(EResolverErrorCode.UNKNOWN_OPERATOR, `Unhandled short-circuit operator: ${operatorId}`);
}

function _resolveIf(
    args: TComplexValue[],
    env: IResolverEnv,
    resolveNode: TResolveNodeFn
): ITypedResolvedValue {
    let firstConditionResult: ITypedResolvedValue | undefined;
    for (let i = 0; i + 1 < args.length; i += 2) {
        const condition = resolveNode(args[i]!, env);
        if (i === 0) {
            firstConditionResult = condition;
        }
        if (condition.value === true) {
            return resolveNode(args[i + 1]!, env);
        }
    }
    if (args.length % 2 === 1) {
        return resolveNode(args[args.length - 1]!, env);
    }
    return {value: undefined, base_type: firstConditionResult!.base_type};
}
