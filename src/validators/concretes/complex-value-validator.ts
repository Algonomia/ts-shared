import {ComplexValueUtils} from '../../complex-values/complex-value.utils';
import type { IBaseMeta, TValidatorError} from '../validators.abstract';
import {AValidator} from '../validators.abstract';
import {EValidatorType} from '../EValidatorType';
import type {EBaseTypes, TComplexValue} from '../../complex-values/complex-value.interface';
import { EValueType} from '../../complex-values/complex-value.interface';
import type {IScope, ITag} from '../../complex-values/tags/tags';
import {OperatorExt} from '../../complex-values/operators/operators';
import {EValidatorErrors} from '../errors.abstract';
import {ObjectUtils} from '../../utils/object-utils';

interface INestedInputErrors {
    position: number;
    errors: TValidatorError[];
}

export interface IComplexValueMeta extends IBaseMeta {
    tag_list?: ITag[];
    scope_list?: IScope[];
    expected_output?: EBaseTypes | null | undefined;
}

export class AlgoComplexValueValidator extends AValidator<TComplexValue | null, IComplexValueMeta> {
    readonly validatorType = EValidatorType.ComplexValue;

    constructor(meta: IComplexValueMeta = {}) {
        super(meta);
        if (meta.required) {
            this.errorCallbacks.push(_valueRequired);
        }
        this.errorCallbacks.push(
            _equationSchemaValidator,
            _unknownOperatorValidator,
            _minArgsValidator,
            _maxArgsValidator,
            _unexpectedInputs.bind(this, meta.expected_output ?? null),
            _unexpectedOutput.bind(this, meta.expected_output ?? null),
            _invalidNestedValues.bind(this, meta.expected_output ?? null, meta.tag_list ?? [], meta.scope_list ?? [])
        );
    }

    getNestedErrorsMap(value: TComplexValue): Map<TComplexValue, TValidatorError> {
        const errors = this.checkErrors(value);

        if (!errors?.length) {
            return new Map();
        }

        return this._buildErrorMap(value, errors);
    }

    private _buildErrorMap(rootValue: TComplexValue, errors: TValidatorError[]): Map<TComplexValue, TValidatorError> {
        const pathErrors = this._flattenErrorPaths(errors);
        const errorMap = new Map<TComplexValue, TValidatorError>();

        for (const { path, errors: pathErrorList } of pathErrors) {
            if (pathErrorList.length === 0) {
                continue;
            }
            const nestedValue = this._getValueAtPath(rootValue, path);
            const mergedErrors: TValidatorError = ObjectUtils.fuseObjects(...pathErrorList.filter(x => x !== null));
            if (nestedValue) {
                errorMap.set(nestedValue, mergedErrors);
            }
        }

        return errorMap;
    }

    private _getValueAtPath(value: TComplexValue, path: number[]): TComplexValue | null {
        let current = value;

        for (const index of path) {
            if (current.type !== EValueType.Operation) {
                continue;
            }
            const args = current.args;
            if (!args || index >= args.length) {
                return null;
            }
            current = args[index]!; // index < args.length checked above
        }

        return current;
    }

    private _flattenErrorPaths(errors: TValidatorError[], currentPath: number[] = []): { path: number[]; errors: TValidatorError[] }[] {
        const result: { path: number[]; errors: TValidatorError[] }[] = [];

        result.push({ path: currentPath, errors });

        for (const error of errors) {
            if (!error) {
                continue;
            }

            const nestedInputErrors = (error[EValidatorErrors.InvalidNestedInputs] ?? []) as INestedInputErrors[];

            for (const { errors: nestedErrors, position } of nestedInputErrors) {
                const nestedPath = [...currentPath, position];
                result.push(...this._flattenErrorPaths(nestedErrors, nestedPath));
            }
        }

        return result;
    }
}

function _valueRequired(value?: TComplexValue | null): null | {required: boolean} {
    if (!value) {
        return {
            required: true
        };
    }
    return null
}

function _equationSchemaValidator(value?: TComplexValue | null) {
    if (!value) {
        return null;
    }
    try {
        ComplexValueUtils.ZComplexValue.parse(value)
        return null;
    } catch {
        return {invalidFormat: true};
    }
}

function _unknownOperatorValidator(value?: TComplexValue | null) {
    if (!value || value.type !== EValueType.Operation) {
        return null;
    }
    try {
        const operator = value.operator_id;
        const operatorExt = OperatorExt.getById(operator);
        if (!operatorExt) {
            return {unknownOperator: true};
        }
        return null;
    } catch {
        return {unknownOperator: true};
    }
}

function _minArgsValidator(value?: TComplexValue | null) {
    if (!value || value.type !== EValueType.Operation) {
        return null;
    }
    const operatorId = value.operator_id;
    const minMax = OperatorExt.getMinMaxArgs(operatorId);
    const nArgs = value?.args?.length ?? 0;
    if (nArgs < minMax.min_args) {
        return {missingArgs: {nMissing: minMax.min_args - nArgs}};
    }
    return null;
}

function _maxArgsValidator(value?: TComplexValue | null) {
    if (!value || value.type !== EValueType.Operation) {
        return null;
    }
    const operatorId = value.operator_id;
    const minMax = OperatorExt.getMinMaxArgs(operatorId);
    if (!minMax.max_args) {
        return null;
    }
    const nArgs = value?.args?.length ?? 0;
    if (nArgs > minMax.max_args) {
        return {overflowingArgs: {nOverflowing: nArgs}};
    }
    return null;
}

function _containsUnknownOperation(value?: TComplexValue | null): boolean {
    if (!value || value.type !== EValueType.Operation) {
        return false;
    }
    return !OperatorExt.getById(value.operator_id) || (value.args ?? []).some(_containsUnknownOperation);
}

function _unexpectedInputs(expectedOutput?: null | EBaseTypes, value?: TComplexValue | null) {
    if (!value || value.type !== EValueType.Operation || _containsUnknownOperation(value)) {
        return null;
    }
    const inputs = ComplexValueUtils.operatorValueExpectedInputs(value, expectedOutput);
    const args = value?.args ?? [];
    const argsExpectedOutputs = args.map(
        (x, i) => ComplexValueUtils.complexValueExpectedOutput(x, inputs[i])
    );
    const wrongInputPosition = inputs.map(
        (x, i) => x !== argsExpectedOutputs[i] ? i : undefined
    ).filter(x => x !== undefined);
    if (wrongInputPosition.length === 0) {
        return null;
    }
    return {wrongInputs: {positions: wrongInputPosition.join(', ')}};
}

function _unexpectedOutput(expectedOutput?: null | EBaseTypes, value?: TComplexValue | null) {
    if (!expectedOutput || !value || _containsUnknownOperation(value)) {
        return null;
    }
    const output = ComplexValueUtils.complexValueExpectedOutput(value, expectedOutput);
    if (expectedOutput !== output) {
        return {unexpectedOutput: {expected_output: expectedOutput, output}};
    }
    return null;
}

function _invalidNestedValues(
    expectedOutput: EBaseTypes | null,
    tagList: ITag[],
    scopeList: IScope[],
    value?: TComplexValue | null
): { invalidNestedInputs: INestedInputErrors[] } | null {
    if (!value) {
        return null;
    }

    if (value.type !== EValueType.Operation) {
        return null;
    }

    const expectedInputs = _containsUnknownOperation(value) ? [] : ComplexValueUtils.operatorValueExpectedInputs(value, expectedOutput);
    const nestedInputErrors: INestedInputErrors[] = [];

    const args = value?.args ?? [];
    for (let i = 0; i < args.length; i++) {
        const arg = args[i];
        const expectedInput = expectedInputs[i];

        const validator = new AlgoComplexValueValidator({ expected_output: expectedInput, tag_list: tagList, scope_list: scopeList });
        const nestedErrors = validator.checkErrors(arg);
        if (!nestedErrors?.length) {
            continue;
        }
        nestedInputErrors.push({ position: i, errors: nestedErrors });
    }

    if (!nestedInputErrors?.length) {
        return null;
    }
    return {invalidNestedInputs: nestedInputErrors};
}
