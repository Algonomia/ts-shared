import { z } from "zod";

export interface IMatchSegment {
    level: number;
    value: string;
}
export type TGroupSegments = IMatchSegment[];

export const ZMatchSegment = z.object({
    level: z.number(),
    value: z.string(),
});

export const ZGroupSegments = z.array(ZMatchSegment).default([]);
