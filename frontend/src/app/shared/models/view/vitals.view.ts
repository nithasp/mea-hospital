import { concatDateTime } from "@shared/functions/date.functions";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IVital, IVitalBase } from "@shared/models/interfaces/http/IPatientVisitData";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";

export class VitalsBaseView {
	id: string;
	idUlid: string;
	note?: string;
	vitals: VitalsView[];
	recordedDate: string;
	recordedTime: string;
	recordedDateTime: string;
	recordedBy: IRecordedBy;

	static mapFromHttpModel(vitalsBaseHttp: IVitalBase): VitalsBaseView {
		const viewModel = new VitalsBaseView();

		viewModel.id = vitalsBaseHttp.id;
		viewModel.idUlid = vitalsBaseHttp.idUlid;
		viewModel.note = vitalsBaseHttp.note;
		viewModel.recordedDate = vitalsBaseHttp.recordedDate;
		viewModel.recordedTime = vitalsBaseHttp.recordedTime;
		viewModel.recordedDateTime = concatDateTime(vitalsBaseHttp.recordedDate, vitalsBaseHttp.recordedTime, true);
		viewModel.recordedBy = vitalsBaseHttp.recordedBy;
		viewModel.vitals = vitalsBaseHttp.vitals.map(vital => VitalsView.mapFromHttpModel(vital));

		return viewModel;
	}
}

export class VitalsView {
	id: number;
	vitalType: IMasterData;
	vitalUnit: IMasterData;
	vitalValue: string;
	patientMedicalDataIdUlid: string;

	static mapFromHttpModel(httpData: IVital): VitalsView {
		const viewModel = new VitalsView();

		viewModel.id = httpData.id;
		viewModel.vitalType = httpData.vitalType;
		viewModel.vitalUnit = httpData.vitalUnit;
		viewModel.vitalValue = httpData.vitalValue;
		viewModel.patientMedicalDataIdUlid = httpData.patientMedicalDataIdUlid;

		return viewModel;
	}
}
