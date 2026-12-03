import {AValidator} from '../../validators.abstract';
import type {IListMeta} from './common';
import { listValueRequired, restrictToList} from './common';
import {EValidatorType} from '../../EValidatorType';

export class AlgoMonoListValidator<T, ID> extends AValidator<T | null, IListMeta<T, ID>> {
    readonly validatorType = EValidatorType.Qcm;

    constructor(meta: IListMeta<T, ID> = {list: []}) {
        super(meta);

        if (meta.required) {
            this.errorCallbacks.push(listValueRequired);
        }
        this.errorCallbacks.push((value) => restrictToList(this.meta.list as T[], value));
    }
}
