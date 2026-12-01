export interface IAddQueue {
  qin_num: String;
  qty_type: number;
  qty_typetransfer: number;
  qin_status: string;
  qin_timein: string;
  qin_data: IPersonData;
  qin_wait: number;
  tyw_name: ITypeWork;
  qin_id: number;
	station_name: string | null;
	status: string | null;
	wait: number | null;
}

export interface IPersonData {
  name: string;
  hn: string;
}

export interface ITypeWork {
  tyw_id: number;
  tyw_name: string;
  tyw_status: string;
}

export interface IAddQueueData {
  name: string;
  id: string;
  vn: string;
	language?: string;
	patientUUid?: string;
}
