export interface IConcurrencyHandler {
	scope: string;
	refreshDataHandler: () => void;
	uniqueId?: string;
}

export interface IConcurrencyEvent {
	key: string;
	uniqueKeyForConcurrency?: string;
}

export interface IConcurrencyPayload {
	recordVersion?: number;
}

export interface IConcurrencyRequest {
	recordVersion?: number;
	updatedAt?: string;
}
