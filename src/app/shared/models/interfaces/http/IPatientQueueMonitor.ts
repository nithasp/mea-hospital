export interface IPatientQueueMonitor {
	getMonitorCall: IMonitorCall[];
	listQueueMonitor: IListQueue[];
	monitorData: IMonitorData;
  queueData?: IMonitorCall;
}

export interface IMonitorCall {
	qin_num: string;
	qus_counter: number;
	textnum: string;
	textcounter: string;
	side: string;
	language: string;
	audio_url: string;
  audio_message: string;
  qus_counter_eng_name: string;
  qus_counter_thai_name: string;
  oldstatus?: string;
  currentStatus?: string;
}

export interface IListQueue {
	hold: string[];
	wait: string[];
}

export interface IMonitorData {
	textTitleLeft: string;
	textTitleRight: string;
	textNumLeft: string;
	textNumRight: string;
	textCounterLeft: string;
	textCounterRight: string;
}


export interface PatientMonitorLayoutConfig {
	showNurse: boolean;
	showDoctor: boolean;
	block: number;
	waitingPerColumn: number;
	onHoldPerColumn: number;
	showServicePoint: boolean;
	showQueue: boolean;
	showLogo: boolean;
}