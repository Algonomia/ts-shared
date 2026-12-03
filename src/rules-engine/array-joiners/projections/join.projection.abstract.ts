export interface IJoinProjection<L, R, Out> {
    merge(left: L, right: R): Out;
    leftOnly(left: L): Out;
    rightOnly(right: R): Out;
}
