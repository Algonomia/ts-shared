import {NullUndefinedUtils} from './null-undefined';

const { isNullOrUndefined } = NullUndefinedUtils;

type TFormDataEntry = string | Blob;

function toFormData(obj: object) {
    const formData = new FormData();
    Object.entries(obj).forEach(([k, value]: [string, unknown]) => {
        if (Array.isArray(value)) {
            value.forEach((v: unknown) => {
                formData.append(k, _toFormDataEntry(v));
            });
        } else if (!isNullOrUndefined(value)) {
            formData.append(k, _toFormDataEntry(value));
        }
    });
    return formData;
}

function _toFormDataEntry(value: unknown): TFormDataEntry {
    return value instanceof Blob ? value : String(value);
}

export const FormDataUtils = {
    toFormData,
};
