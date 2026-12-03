import {AEnhancedEnumFactory} from '../ts-templates/enhanced-enum-factory.abstract';

export enum EValidatorErrors {
    Required = 'required',
    MinLength = 'minlength',
    MaxLength = 'maxlength',
    Min = 'min',
    Max = 'max',
    WrongUrl = 'wrongUrl',
    InvalidEmail = 'invalidEmail',
    InvalidPhone = 'invalidPhone',
    InvalidFormat = 'invalidFormat',
    InvalidSubDate = 'invalidSubDate',
    InvalidPeriod = 'invalidPeriod',
    NotInList = 'notInList',
    ForbiddenExtension = 'forbiddenExtension',
    MaxSizeExceeded = 'maxSizeExceeded',
    MinDateExceeded = 'minDateExceeded',
    MaxDateExceeded = 'maxDateExceeded',
    NotRespectedBound = 'notRespectedBound',
    InvalidObject = 'invalidObject',
    UnknownOperator = 'unknownOperator',
    MissingArgs = 'missingArgs',
    OverflowingArgs = 'overflowingArgs',
    WrongInputs = 'wrongInputs',
    UnexpectedOutput = 'unexpectedOutput',
    InvalidNestedInputs = 'invalidNestedInputs',
    InvalidValues = 'invalidValues',
    MissingKeys = 'missingKeys',
    UnauthorizedKeys = 'unauthorizedKeys'
}

export class ValidatorErrors extends AEnhancedEnumFactory {
    static readonly required = new ValidatorErrors(EValidatorErrors.Required, 'Shared.ValidatorErrors.required');
    static readonly minlength = new ValidatorErrors(EValidatorErrors.MinLength, 'Shared.ValidatorErrors.minlength');
    static readonly maxlength = new ValidatorErrors(EValidatorErrors.MaxLength, 'Shared.ValidatorErrors.maxlength');
    static readonly min = new ValidatorErrors(EValidatorErrors.Min, 'Shared.ValidatorErrors.min');
    static readonly max = new ValidatorErrors(EValidatorErrors.Max, 'Shared.ValidatorErrors.max');
    static readonly wrongUrl = new ValidatorErrors(EValidatorErrors.WrongUrl, 'Shared.ValidatorErrors.wrongUrl');
    static readonly invalidEmail = new ValidatorErrors(EValidatorErrors.InvalidEmail, 'Shared.ValidatorErrors.invalidEmail');
    static readonly invalidPhone = new ValidatorErrors(EValidatorErrors.InvalidPhone, 'Shared.ValidatorErrors.invalidPhone');
    static readonly invalidFormat = new ValidatorErrors(EValidatorErrors.InvalidFormat, 'Shared.ValidatorErrors.invalidFormat');
    static readonly invalidSubDate = new ValidatorErrors(EValidatorErrors.InvalidSubDate, 'Shared.ValidatorErrors.invalidSubDate');
    static readonly invalidPeriod = new ValidatorErrors(EValidatorErrors.InvalidPeriod, 'Shared.ValidatorErrors.invalidPeriod');
    static readonly notInList = new ValidatorErrors(EValidatorErrors.NotInList, 'Shared.ValidatorErrors.notInList');
    static readonly forbiddenExtension = new ValidatorErrors(EValidatorErrors.ForbiddenExtension, 'Shared.ValidatorErrors.forbiddenExtension');
    static readonly maxSizeExceeded = new ValidatorErrors(EValidatorErrors.MaxSizeExceeded, 'Shared.ValidatorErrors.maxSizeExceeded');
    static readonly minDateExceeded = new ValidatorErrors(EValidatorErrors.MinDateExceeded, 'Shared.ValidatorErrors.minDateExceeded');
    static readonly maxDateExceeded = new ValidatorErrors(EValidatorErrors.MaxDateExceeded, 'Shared.ValidatorErrors.maxDateExceeded');
    static readonly invalidObject = new ValidatorErrors(EValidatorErrors.InvalidObject, 'Shared.ValidatorErrors.invalidObject');
    static readonly notRespectedBound = new ValidatorErrors(EValidatorErrors.NotRespectedBound, 'Shared.ValidatorErrors.notRespectedBound');
    static readonly invalidValues = new ValidatorErrors(EValidatorErrors.InvalidValues, 'Shared.ValidatorErrors.invalidValues');
    static readonly missingKeys = new ValidatorErrors(EValidatorErrors.MissingKeys, 'Shared.ValidatorErrors.missingKeys');
    static readonly unauthorizedKeys = new ValidatorErrors(EValidatorErrors.UnauthorizedKeys, 'Shared.ValidatorErrors.unauthorizedKeys');
    static readonly unknownOperator = new ValidatorErrors(EValidatorErrors.UnknownOperator, 'Shared.ValidatorErrors.unknownOperator');
    static readonly missingArgs = new ValidatorErrors(EValidatorErrors.MissingArgs, 'Shared.ValidatorErrors.missingArgs');
    static readonly overflowingArgs = new ValidatorErrors(EValidatorErrors.OverflowingArgs, 'Shared.ValidatorErrors.overflowingArgs');
    static readonly wrongInputs = new ValidatorErrors(EValidatorErrors.WrongInputs, 'Shared.ValidatorErrors.wrongInputs');
    static readonly unexpectedOutput = new ValidatorErrors(EValidatorErrors.UnexpectedOutput, 'Shared.ValidatorErrors.unexpectedOutput');
    static readonly invalidNestedInputs = new ValidatorErrors(EValidatorErrors.InvalidNestedInputs, 'Shared.ValidatorErrors.invalidNestedInputs');

    static getErrorFromId(id: EValidatorErrors) {
        return (this.getById(id) as ValidatorErrors | undefined)?.text ?? 'Shared.ValidatorErrors.default';
    }

    private constructor(_id: EValidatorErrors, readonly text: string) {
        super(_id);
    }
}
