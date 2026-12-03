import type {IJoinProjection} from './join.projection.abstract';

type _TRec = Record<string, unknown>;

export class KeepKeysProjection<L extends _TRec = _TRec, R extends _TRec = _TRec> implements IJoinProjection<L, R, _TRec> {
    constructor(
        private readonly _leftKeys: (string & keyof L)[],
        private readonly _rightKeys: (string & keyof R)[],
        private readonly _leftDefault: unknown = undefined,
        private readonly _rightDefault: unknown = undefined,
    ) {}

    merge(left: L, right: R): _TRec {
        return {...this.leftOnly(left), ...this.rightOnly(right)};
    }

    leftOnly(left: L): _TRec {
        const result: _TRec = {};
        for (const key of this._leftKeys) {
            result[key] = left[key] ?? this._leftDefault;
        }
        return result;
    }

    rightOnly(right: R): _TRec {
        const result: _TRec = {};
        for (const key of this._rightKeys) {
            result[key] = right[key] ?? this._rightDefault;
        }
        return result;
    }
}
