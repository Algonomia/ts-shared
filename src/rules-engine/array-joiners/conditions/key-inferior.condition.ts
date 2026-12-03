import {AJoinCondition} from './join.condition.abstract';

type _TRec = Record<string, unknown>;

export class KeyInferiorCondition<L extends _TRec = _TRec, R extends _TRec = _TRec> extends AJoinCondition<L, R> {
    private _sorted: R[] = [];

    constructor(
        private readonly _leftKey: string & keyof L,
        private readonly _rightKey: string & keyof R,
    ) {
        super();
    }

    override preprocessFindMatch(right: R[]): void {
        this._sorted = [...right].sort((a, b) => {
            if (a[this._rightKey] < b[this._rightKey]) {
                return -1;
            }
            if (a[this._rightKey] > b[this._rightKey]) {
                return 1;
            }
            return 0;
        });
    }

    findMatches(left: L): R[] {
        const idx = this._upperBound(left[this._leftKey]);
        return this._sorted.slice(idx);
    }

    findFirstMatch(left: L): R | undefined {
        const idx = this._upperBound(left[this._leftKey]);
        return this._sorted[idx];
    }

    private _upperBound(leftVal: L[string & keyof L]): number {
        let lo = 0;
        let hi = this._sorted.length;
        while (lo < hi) {
            const mid = (lo + hi) >>> 1;
            if ((this._sorted[mid]![this._rightKey] as unknown as number) <= (leftVal as unknown as number)) {
                lo = mid + 1;
            } else {
                hi = mid;
            }
        }
        return lo;
    }
}
