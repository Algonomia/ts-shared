import type {IJsonObject, TJsonValue} from '../interface/json-object.type';

function isObject(x: unknown): x is Record<string, unknown> {
    return typeof x === 'object' && x !== null;
}

function deepCopy<T extends TJsonValue>(value?: T): T | null {
    if (value === null || value === undefined || typeof value !== 'object') {
        return value ?? null;
    }

    if (Array.isArray(value)) {
        return value.map(item => deepCopy(item)) as T;
    }

    const copied: IJsonObject = {};
    for (const key in value) {
        if (Object.prototype.hasOwnProperty.call(value, key)) {
            copied[key] = deepCopy(value[key]);
        }
    }
    return copied as T;
}

function fuseObjects<T extends Record<string, unknown>>(...objects: T[]): T {
    return objects.reduce((acc, obj) => ({ ...acc, ...obj }), {} as T);
}

export type TDeepAccess<T, Keys extends PropertyKey[]> =
    Keys extends [infer First extends keyof T, ...infer Rest extends PropertyKey[]]
        ? TDeepAccess<T[First], Rest>
        : Keys extends []
            ? T
            : unknown;

function deepAccess<T, K extends PropertyKey[]>(obj: T, keys: [...K]): TDeepAccess<T, K> | undefined {
    let value: unknown = obj;
    for (const key of keys) {
        if (!isObject(value) && !Array.isArray(value)) {
            return undefined;
        }
        value = (value as Record<PropertyKey, unknown>)[key];
    }
    return value as TDeepAccess<T, K>;
}

export const ObjectUtils = {
    isObject,
    deepCopy,
    fuseObjects,
    deepAccess,
};
