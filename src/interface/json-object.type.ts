import z from "zod";

export type TJsonValue = string | number | boolean | null | IJsonObject | TJsonValue[];
export interface IJsonObject { [key: string]: TJsonValue }

export const ZJsonValue: z.ZodType<TJsonValue> = z.lazy(() =>
    z.union([
        z.string(),
        z.number(),
        z.boolean(),
        z.null(),
        ZJsonObject,
        z.array(ZJsonValue),
    ])
);

export const ZJsonObject: z.ZodType<IJsonObject> = z.lazy(() =>
    z.record(z.string(), ZJsonValue)
);
