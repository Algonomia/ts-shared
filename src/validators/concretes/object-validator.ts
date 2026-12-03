import type {IJsonObject} from '../../interface/json-object.type';
import { ZJsonObject} from '../../interface/json-object.type';
import type { IBaseMeta, IBasicErrorChecker, TAnyValidator} from '../validators.abstract';
import {AValidator, ValidatorGroup} from '../validators.abstract';
import {EValidatorType} from '../EValidatorType';

export interface IObjectMeta extends IBaseMeta {
    mapKeyValidator: Map<string, TAnyValidator>;
    mandatoryKeys?: string[];
    mapKeyTitles?: Map<string, string>;
}

export class AlgoObjectValidator extends AValidator<IJsonObject | null, IObjectMeta> {
    readonly validatorType = EValidatorType.Object;

    constructor(meta: IObjectMeta = {mapKeyValidator: new Map()}) {
        super(meta);
        this.errorCallbacks.push(_isValidObject);
        this.errorCallbacks.push(_checkUnauthorizedKeys.bind(this, meta.mapKeyValidator));
        this.errorCallbacks.push(_checkMissingKeys.bind(this, meta.mandatoryKeys));
        this.errorCallbacks.push(_checkValues.bind(this, meta.mapKeyValidator));
        if (meta.required) {
            this.errorCallbacks.push(_valueRequired);
        }
    }
}

function _valueRequired(value?: IJsonObject | null): null | {required: boolean} {
    if (!value) {
        return {
            required: true
        };
    }
    return null
}

function _isValidObject(value?: IJsonObject | null) {
    if (!value) {
        return null;
    }
    try {
        ZJsonObject.parse(value)
        return null;
    } catch {
        return {invalidObject: true};
    }
}

function _checkUnauthorizedKeys(mapKeyValidator: Map<string, TAnyValidator>, value?: IJsonObject | null) {
    if (!value) {
        return null;
    }
    try {
        const keys = Array.from(Object.keys(value));
        const expectedKeys = Array.from(mapKeyValidator.keys());
        const unauthorizedKeys = keys.filter(x => !expectedKeys.includes(x));

        if (unauthorizedKeys.length === 0) {
            return null;
        }

        return {unauthorizedKeys: {unauthorizedKeys}};
    } catch {
        return null;
    }
}

function _checkMissingKeys(mandatoryKeys?: string[], value?: IJsonObject | null) {
    if (!value || !mandatoryKeys?.length) {
        return null;
    }
    try {
        const keys = Array.from(Object.keys(value));
        const missingKeys = mandatoryKeys.filter(x => !keys.includes(x));

        if (missingKeys.length === 0) {
            return null;
        }

        return {missingKeys: {missingKeys}};
    } catch {
        return null;
    }
}

function _checkValues(mapKeyValidator: Map<string, IBasicErrorChecker<unknown>>, value?: IJsonObject | null) {
    if (!value) {
        return null;
    }
    try {
        const entries = Array.from(mapKeyValidator.entries());
        // Pre-existing behavior kept as-is: nested errors are evaluated but never reported
        // (the original `return {invalidValues: true}` sat inside a forEach callback and was a no-op).
        entries.forEach(([key, validator]) => {
            ValidatorGroup.hasErrors(validator.checkErrors(value[key]));
        });
        return null;
    } catch {
        return null;
    }
}
