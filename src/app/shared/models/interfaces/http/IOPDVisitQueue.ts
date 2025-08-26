export interface IOPDVisitQueue {
	qin_num: string;
	qty_type: number;
	qty_typetransfer: number;
	qin_status: string;
	qin_timein: string;
	qin_data: IPersonData;
	qin_wait: number;
	tyw_name: ITypeWork;
	qin_id: number;
	station_name: string;
	status: string;
	wait: number;
	qin_user: string;
	qin_user_name: string;
	call_count: number;
	last_called_at: string | null;
}

export interface IPersonData {
	name: string;
	hn: string;
	language: string;
	patientUUid: string;
	counter: number;
}

export interface ITypeWork {
	tyw_id: number;
	tyw_name: string;
	tyw_status: string;
}

export interface IOPDVisitAddQueueData {
	name: string;
	id: string;
	vn: string;
	language?: string;
	patientUUid?: string;
}
