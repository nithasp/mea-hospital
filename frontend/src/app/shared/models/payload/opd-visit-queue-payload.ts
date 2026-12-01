import { IOPDVisitAddQueueData } from "../interfaces/http/IOPDVisitQueue";

export class OPDVisitAddQueuePayload {
	vn: string;
	qty_type: string;
	order: number | null;
	qin_data: Partial<{
		name: string;
		hn: string;
		language: string;
		patientUUid: string;
	}>;

	static mapFromDataModel(formData: IOPDVisitAddQueueData, qtyType: any, order: number | null = null): OPDVisitAddQueuePayload {
		const payload = new OPDVisitAddQueuePayload();
		payload.vn = formData.vn as string;
		payload.qty_type = qtyType;
		payload.order = order;
		payload.qin_data = {
			name: formData.name,
			hn: formData.id,
			language: formData?.language ?? "en-us",
			patientUUid: formData?.patientUUid ?? ""
		};
		return payload;
	}
}
