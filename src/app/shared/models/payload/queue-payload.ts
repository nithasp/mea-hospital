import { IAddQueueData } from "../interfaces/http/IQueue";

export class AddQueuePayload {
  vn: string;
  qty_type: string;
  order: number | null;
  qin_data: Partial<{
		name: string;
		hn: string;
		language: string;
		patientUUid: string;
	}>

	static mapFromDataModel(formData: IAddQueueData, qtyType : any, order: number | null = null): AddQueuePayload {
		const payload = new AddQueuePayload();
		payload.vn = formData.vn as string;
    payload.qty_type = qtyType;
		payload.order = order;
    payload.qin_data = {
      name: formData.name,
      hn: formData.id,
			language: formData?.language ?? "en-us",
			patientUUid: formData?.patientUUid ?? ""
    }
		return payload;
	}
}

