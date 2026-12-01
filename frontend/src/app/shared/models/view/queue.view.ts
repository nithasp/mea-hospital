import { IAddQueue, IPersonData, ITypeWork } from "../interfaces/http/IQueue";

export class QueueAddViewModel {
  qin_num: String;
  qty_type: number;
  qty_typetransfer: number;
  qin_status: string;
  qin_timein: string;
  qin_data: IPersonData | null;
  qin_wait: number;
  tyw_name: ITypeWork | null;
  qin_id: number;
	station_name: string | null;
	status: string | null;
	wait: number | null;


  static mapForViewModel(httpData: IAddQueue) {
    const viewModel = new QueueAddViewModel();

    viewModel.qin_num = httpData.qin_num;
    viewModel.qty_type = httpData.qty_type;
    viewModel.qty_typetransfer = httpData.qty_typetransfer;
    viewModel.qin_status = httpData.qin_status;
    viewModel.qin_timein = httpData.qin_timein;
    viewModel.qin_wait = httpData.qin_wait;
    viewModel.qin_id = httpData.qin_id;
    viewModel.tyw_name = httpData?.tyw_name ? QueueTypeWorkViewModel.mapFromViewModel(httpData.tyw_name) : null;
    viewModel.qin_data = httpData?.qin_data ? QueuePatientDetailViewModel.mapFromViewModel(httpData.qin_data) : null;
		viewModel.station_name = httpData.station_name;
		viewModel.status = httpData.status;
		viewModel.wait = httpData.wait;

    return viewModel;
  }
}

export class QueueTypeWorkViewModel {
  tyw_id: number;
  tyw_name: string;
  tyw_status: string;

  static mapFromViewModel(httpData: ITypeWork){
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

  static mapFromViewModel(httpData: IPersonData){
    const viewData = new QueuePatientDetailViewModel();
    viewData.name = httpData.name;
    viewData.hn = httpData.hn;
    return viewData;
  }
}
