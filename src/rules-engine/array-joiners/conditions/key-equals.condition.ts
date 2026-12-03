import {AJoinCondition} from './join.condition.abstract';

type _TRec = Record<string, unknown>;

export class KeyEqualsCondition<L extends _TRec = _TRec, R extends _TRec = _TRec> extends AJoinCondition<L, R> {
    private _map = new Map<unknown, R[]>();

    constructor(
        private readonly _leftKey: string & keyof L,
        private readonly _rightKey: string & keyof R,
    ) {
        super();
    }

    override preprocessFindMatch(right: R[]): void {
        this._map = new Map();
        for (const r of right) {
            const key = r[this._rightKey];
            const existing = this._map.get(key);
            if (existing) {
                existing.push(r);
            } else {
                this._map.set(key, [r]);
            }
        }
    }

    findMatches(left: L): R[] {
        return this._map.get(left[this._leftKey]) ?? [];
    }

    findFirstMatch(left: L): R | undefined {
        return this._map.get(left[this._leftKey])?.[0];
    }
}
