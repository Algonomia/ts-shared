import {AFilter} from '../filter.abstract';

export class CallbackFilter<I> extends AFilter<I> {
    constructor(private readonly _callback: (x: I) => boolean) {
        super();
    }

    evaluate(x: I) {
        return this._callback(x);
    }
}
