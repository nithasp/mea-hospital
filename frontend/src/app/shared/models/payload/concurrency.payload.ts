import { IConcurrencyPayload } from "@shared/models/interfaces/base/IConcurrency";

export class ConcurrencyPayload implements IConcurrencyPayload {
	recordVersion?: number;
}

export class UniqueItemConcurrencyPayload extends ConcurrencyPayload {
	uniqueIdForConcurrency?: string;
}
