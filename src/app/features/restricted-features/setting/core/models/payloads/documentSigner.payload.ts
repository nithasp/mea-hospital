import { DocumentSignerFormModel } from "../forms/documentSigner.form";

export class AddDocumentSignerPayload {
	id: number | null;
	work_type: string;
	name: string;
	position: string;
	phoneNumber: string;

	static mapFromFormModel(formData: DocumentSignerFormModel): AddDocumentSignerPayload {
		const payload = new AddDocumentSignerPayload();
		payload.id = formData.id;
		payload.work_type = formData.workTypeId.toString();
		payload.name = formData.name;
		payload.position = formData.position;
		payload.phoneNumber = formData.phoneNumber ? formData.phoneNumber.replaceAll("-", "") : formData.phoneNumber;
		return payload;
	}
}

export class UpdateDocumentSignerPayload {
	id: number;
	name: string;
	position: string;
	phoneNumber: string;

	static mapFromFormModel(formData: DocumentSignerFormModel): UpdateDocumentSignerPayload {
		const payload = new UpdateDocumentSignerPayload();
		payload.id = formData.id || 0;
		payload.name = formData.name;
		payload.position = formData.position;
		payload.phoneNumber = formData.phoneNumber ? formData.phoneNumber.replaceAll("-", "") : formData.phoneNumber;
		return payload;
	}
}

// NOTE: example from postman
// API: {{mea}}/v1/master/add-signatory
// at: Wed, 11 Oct 2023 21:36:38 GMT
// example = {
//   "work_type": "2", // 1=งานใบส่งตัว 2=งานสังคมสงเคราะห์
//   "name": "ผู้ลงนามงานใบส่งตัว 2 new",
//   "position": "พนักงานทั่วไป"
// }
