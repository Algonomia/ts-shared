import {EValidatorErrors} from './errors.abstract';
import {EValidatorType} from './EValidatorType';
import {ECrossValidatorType} from './ECrossValidatorType';

export interface BaseMeta {
    label?: string;
    placeholder?: string;
    hint?: string;
    required?: boolean;
    colSpan?: number;
}

export type ValidatorError = Partial<{[key in EValidatorErrors]: any}> | null;

export type TGroupErrors<T extends Record<string, any> = Record<string, any>> = {
    members: [Extract<keyof T, string>, ValidatorError[]][];
    cross: ValidatorError[];
};

export type TCheckErrors = ValidatorError[] | TGroupErrors<any>;

export interface BasicErrorChecker<T> {
    checkErrors: (x?: T) => TCheckErrors
}

export abstract class AValidator<T, M extends BaseMeta> implements BasicErrorChecker<T> {
    abstract readonly validator_type: EValidatorType;

    errorCallbacks: ((x?: T) => ValidatorError)[] = [];
    constructor(readonly meta: M) {}

    checkErrors(x?: T) {
        return this.errorCallbacks.map(callback => callback(x)).filter(x => !!x);
    }
}

export abstract class ACrossValidator<T> implements BasicErrorChecker<T> {
    abstract readonly validator_type: ECrossValidatorType;
    abstract readonly meta: BaseMeta;
    abstract memberValidators(): Record<string, AValidator<any, any>>;
    abstract checkErrors(x?: T): TCheckErrors;
}

type TValidatorMap<T extends Record<string, any>> = {
    [K in keyof T]?: AValidator<T[K], any>;
};

export class ValidatorGroup<T extends Record<string, any>> implements BasicErrorChecker<T> {
    static createFromValidatorGroup<S extends Record<string, any>>(...validatorGroups: ValidatorGroup<S>[]) {
        return new ValidatorGroup<S>(
            Object.assign({}, ...validatorGroups.map(group => group.validatorMap)),
            validatorGroups.flatMap(group => group.crossValidators)
        );
    }

    private _validatorMap: TValidatorMap<T> = {};
    private _crossValidators: ACrossValidator<any>[] = [];

    constructor(validatorMap: TValidatorMap<T> = {}, crossValidators: ACrossValidator<any>[] = []) {
        (Object.entries(validatorMap) as [keyof T, AValidator<T[keyof T], any>][]).forEach(([key, value]) => {
            this._validatorMap[key] = value;
        });
        this._crossValidators = [...crossValidators];
    }

    get validatorMap(): TValidatorMap<T> {
        return {...this._validatorMap};
    }

    get crossValidators(): ACrossValidator<any>[] {
        return [...this._crossValidators];
    }

    checkErrors(keyValues?: T): TGroupErrors<T> {
        const members: [Extract<keyof T, string>, ValidatorError[]][] = [];
        for (const key in this._validatorMap) {
            const errs = this._validatorMap[key]?.checkErrors(keyValues ? keyValues[key] : undefined) ?? [];
            if (errs.length > 0) {
                members.push([key as Extract<keyof T, string>, errs]);
            }
        }
        return {members, cross: this.crossErrors(keyValues)};
    }

    crossErrors(keyValues?: T): ValidatorError[] {
        return this._crossValidators.flatMap(validator => ValidatorGroup.collectErrors(validator.checkErrors(keyValues)));
    }

    static hasErrors(e: TCheckErrors): boolean {
        return ValidatorGroup.collectErrors(e).length > 0;
    }

    static collectErrors(e: TCheckErrors): ValidatorError[] {
        if (Array.isArray(e)) {
            return e.filter(x => !!x);
        }
        return [
            ...e.members.flatMap(([, errs]) => errs),
            ...e.cross
        ].filter(x => !!x);
    }
}
