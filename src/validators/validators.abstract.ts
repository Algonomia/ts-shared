import type {EValidatorErrors} from './errors.abstract';
import type {EValidatorType} from './EValidatorType';
import type {ECrossValidatorType} from './ECrossValidatorType';

export interface IBaseMeta {
    label?: string;
    placeholder?: string;
    hint?: string;
    required?: boolean;
    colSpan?: number;
}

export type TValidatorError = Partial<Record<EValidatorErrors, unknown>> | null;

export interface IGroupErrors<T extends object = Record<string, unknown>> {
    members: [Extract<keyof T, string>, TValidatorError[]][];
    cross: TValidatorError[];
}

export type TCheckErrors = TValidatorError[] | IGroupErrors<never>;

export interface IBasicErrorChecker<T> {
    checkErrors(x?: T): TCheckErrors;
}

export abstract class AValidator<T, M extends IBaseMeta> implements IBasicErrorChecker<T> {
    abstract readonly validatorType: EValidatorType;

    errorCallbacks: ((x?: T) => TValidatorError)[] = [];
    constructor(readonly meta: M) {}

    checkErrors(x?: T) {
        return this.errorCallbacks.map(callback => callback(x)).filter(x => !!x);
    }
}

export type TAnyValidator = AValidator<never, IBaseMeta>;

export abstract class ACrossValidator<T> implements IBasicErrorChecker<T> {
    abstract readonly validatorType: ECrossValidatorType;
    abstract readonly meta: IBaseMeta;
    abstract memberValidators(): Record<string, TAnyValidator>;
    abstract checkErrors(x?: T): TCheckErrors;
}

type TValidatorMap<T extends object> = {
    [K in keyof T]?: AValidator<T[K], IBaseMeta>;
};

export class ValidatorGroup<T extends object> implements IBasicErrorChecker<T> {
    static createFromValidatorGroup<S extends object>(...validatorGroups: ValidatorGroup<S>[]) {
        return new ValidatorGroup<S>(
            Object.assign({}, ...validatorGroups.map(group => group.validatorMap)),
            validatorGroups.flatMap(group => group.crossValidators)
        );
    }

    private _validatorMap: TValidatorMap<T> = {};
    private _crossValidators: ACrossValidator<unknown>[] = [];

    constructor(validatorMap: TValidatorMap<T> = {}, crossValidators: ACrossValidator<unknown>[] = []) {
        (Object.entries(validatorMap) as [keyof T, AValidator<T[keyof T], IBaseMeta>][]).forEach(([key, value]) => {
            this._validatorMap[key] = value;
        });
        this._crossValidators = [...crossValidators];
    }

    get validatorMap(): TValidatorMap<T> {
        return {...this._validatorMap};
    }

    get crossValidators(): ACrossValidator<unknown>[] {
        return [...this._crossValidators];
    }

    checkErrors(keyValues?: T): IGroupErrors<T> {
        const members: [Extract<keyof T, string>, TValidatorError[]][] = [];
        for (const key in this._validatorMap) {
            const errs = this._validatorMap[key]?.checkErrors(keyValues ? keyValues[key] : undefined) ?? [];
            if (errs.length > 0) {
                members.push([key as Extract<keyof T, string>, errs]);
            }
        }
        return {members, cross: this.crossErrors(keyValues)};
    }

    crossErrors(keyValues?: T): TValidatorError[] {
        return this._crossValidators.flatMap(validator => ValidatorGroup.collectErrors(validator.checkErrors(keyValues)));
    }

    static hasErrors(e: TCheckErrors): boolean {
        return ValidatorGroup.collectErrors(e).length > 0;
    }

    static collectErrors(e: TCheckErrors): TValidatorError[] {
        if (Array.isArray(e)) {
            return e.filter(x => !!x);
        }
        return [
            ...e.members.flatMap(([, errs]) => errs),
            ...e.cross
        ].filter(x => !!x);
    }
}
