import { formatLocalDateTime } from '@shared/functions';
import { IOPDVisitQueue, IPersonData, ITypeWork } from "../interfaces/http/IOPDVisitQueue";
import { DATETIME_DISPLAY_FORMAT } from '@shared/constants/date-time';

export class OPDVisitQueueViewModel {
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
  last_called_at_string: string | null;

	static mapForViewModel(httpData: IOPDVisitQueue): OPDVisitQueueViewModel {
		const viewModel = new OPDVisitQueueViewModel();

		viewModel.qin_num = httpData.qin_num;
		viewModel.qty_type = httpData.qty_type;
		viewModel.qty_typetransfer = httpData.qty_typetransfer;
		viewModel.qin_status = httpData.qin_status;
		viewModel.qin_timein = httpData.qin_timein;
		viewModel.qin_wait = httpData.qin_wait;
		viewModel.qin_id = httpData.qin_id;
		viewModel.tyw_name = QueueTypeWorkViewModel.mapFromViewModel(httpData.tyw_name ?? {});
		viewModel.qin_data = QueuePatientDetailViewModel.mapFromViewModel(httpData.qin_data ?? {});
		viewModel.station_name = httpData.station_name;
		viewModel.status = httpData.status;
		viewModel.wait = httpData.wait;
    viewModel.qin_user = httpData.qin_user;
    viewModel.qin_user_name = httpData.qin_user_name;
    viewModel.call_count = httpData.call_count ?? 0;
    viewModel.last_called_at_string = httpData?.last_called_at ?? "";
		viewModel.last_called_at = formatLocalDateTime(httpData.last_called_at ?? "", DATETIME_DISPLAY_FORMAT);

		return viewModel;
	}
}

export class QueueTypeWorkViewModel {
	tyw_id: number;
	tyw_name: string;
	tyw_status: string;

	static mapFromViewModel(httpData: ITypeWork) {
		const viewData = new QueueTypeWorkViewModel();
		viewData.tyw_id = httpData.tyw_id;
		viewData.tyw_name = httpData.tyw_name;
		viewData.tyw_status = httpData.tyw_status;
		return viewData;
	}
}

export class QueuePatientDetailViewModel {
	name: string;
	hn: string;
	language: string;
	patientUUid: string;
	counter: number;

	static mapFromViewModel(httpData: IPersonData) {
		const viewData = new QueuePatientDetailViewModel();
		viewData.name = httpData.name;
		viewData.hn = httpData.hn;
		viewData.language = httpData.language;
		viewData.patientUUid = httpData.patientUUid;
		viewData.counter = httpData.counter;
		return viewData;
	}
}
