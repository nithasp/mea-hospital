export interface IOpdDoctorAdmitRequestCancelPayload {
	requester_note: string;
	requester_cancel_note: string;
}

export class OpdDoctorAdmitRequestCancelPayload implements IOpdDoctorAdmitRequestCancelPayload {
	requester_note: string = "";
	requester_cancel_note: string = "";

	constructor(requester_note: string, requester_cancel_note: string) {
    this.requester_note = requester_note;
    this.requester_cancel_note = requester_cancel_note;
  }
}
