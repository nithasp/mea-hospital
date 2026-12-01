export interface IVitalSignInputTableInput {
	vitalSignId: number | null;
	dateTime: string | null;
	systolic: number | null;
	pulseRate: number | null;
	temperature: number | null;
	respiratoryRate: number | null;
	o2Sat: number | null;
	spo2: number | null;
	note: string | null;
	customFields: string | null;
}
