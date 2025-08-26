import { IListQueue, IMonitorCall, IMonitorData, IPatientQueueMonitor } from "../interfaces/http/IPatientQueueMonitor";

export class PatientQueueMonitorViewModel {
	getMonitorCall: MonitorCallViewModel[];
	listQueueMonitor: ListQueueViewModel[];
	monitorData: MonitorDataViewModel;
	queueData?: MonitorCallViewModel;

	static mapFromHttpModel(httpData: IPatientQueueMonitor): PatientQueueMonitorViewModel {
		const viewModel = new PatientQueueMonitorViewModel();

		viewModel.getMonitorCall = httpData.getMonitorCall.map(_x => MonitorCallViewModel.mapFromHttpModel(_x));
		viewModel.listQueueMonitor = httpData.listQueueMonitor.map(_x => ListQueueViewModel.mapFromHttpModel(_x));
		viewModel.monitorData = MonitorDataViewModel.mapFromHttpModel(httpData.monitorData);

		return viewModel;
	}
}

export class MonitorCallViewModel {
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
  old_status?: string;
  current_status?: string;

	static mapFromHttpModel(httpData: IMonitorCall): MonitorCallViewModel {
		const viewModel = new MonitorCallViewModel();

		viewModel.qin_num = httpData.qin_num?.toString();
		viewModel.qus_counter = httpData.qus_counter;
		viewModel.textnum = httpData.textnum;
		viewModel.textcounter = httpData.textcounter;
		viewModel.side = httpData.side;
		viewModel.language = httpData.language;
		viewModel.audio_url = httpData.audio_url;
    viewModel.audio_message = httpData.audio_message;
    viewModel.qus_counter_eng_name = httpData.qus_counter_eng_name;
    viewModel.qus_counter_thai_name = httpData.qus_counter_thai_name;
    viewModel.old_status = httpData.oldstatus;
    viewModel.current_status = httpData.currentStatus;

		return viewModel;
	}
}

export class ListQueueViewModel {
	hold: string[];
	wait: string[];

	static mapFromHttpModel(httpData: IListQueue): ListQueueViewModel {
		const viewModel = new ListQueueViewModel();

		viewModel.hold = httpData.hold;
		viewModel.wait = httpData.wait;

		return viewModel;
	}
}

export class MonitorDataViewModel {
	textTitleLeft: string;
	textTitleRight: string;
	textNumLeft: string;
	textNumRight: string;
	textCounterLeft: string;
	textCounterRight: string;

	static mapFromHttpModel(httpData: IMonitorData): MonitorDataViewModel {
		const viewModel = new MonitorDataViewModel();

		viewModel.textTitleLeft = httpData.textTitleLeft;
		viewModel.textTitleRight = httpData.textTitleRight;
		viewModel.textNumLeft = httpData.textNumLeft;
		viewModel.textNumRight = httpData.textNumRight;
		viewModel.textCounterLeft = httpData.textCounterLeft;
		viewModel.textCounterRight = httpData.textCounterRight;

		return viewModel;
	}
}
