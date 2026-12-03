import type {IJoinProjection} from './join.projection.abstract';

type _TRec = Record<string, unknown>;

export class SpreadMergeProjection<L extends _TRec = _TRec, R extends _TRec = _TRec> implements IJoinProjection<L, R, L & R> {
    merge(left: L, right: R): L & R {
        return {...left, ...right};
    }

    leftOnly(left: L): L & R {
        return {...left} as L & R;
    }

    rightOnly(right: R): L & R {
        return {...right} as L & R;
    }
}
