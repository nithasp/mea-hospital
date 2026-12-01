import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IAttachment } from "@shared/models/interfaces/http/IAttachment";
import { ICommonNote, INurseNote } from "@shared/models/interfaces/http/IPatientVisitData";

import { IRecordedBy } from "../interfaces/http/IRecordedBy";

export class NurseNoteView {
	id: string;
	note: string;
	noteType: IMasterData;
	patientMedicalDataIdUlid: any;
	attachments: IAttachment[];

	static mapFromHttpModel(httpData: INurseNote) {
		const viewModel = new NurseNoteView();

		viewModel.id = httpData.id;
		viewModel.note = httpData.note;
		viewModel.noteType = httpData.noteType;
		viewModel.patientMedicalDataIdUlid = httpData.patientMedicalDataIdUlid;
		viewModel.attachments = httpData.attachments;

		return viewModel;
	}
}

export class CommonNoteView {
	id: string;
	note: string;
	noteType: IMasterData;
	patientMedicalDataIdUlid: any;
	attachments: IAttachment[];
	updatedBy: IRecordedBy;
	updatedAt: string;
	static mapFromHttpModel(httpData: ICommonNote) {
		const viewModel = new CommonNoteView();

		viewModel.id = httpData.id;
		viewModel.note = httpData.note;
		viewModel.noteType = httpData.noteType;
		viewModel.patientMedicalDataIdUlid = httpData.patientMedicalDataIdUlid;
		viewModel.attachments = httpData.attachments;
		viewModel.updatedBy = httpData?.updatedBy;
		viewModel.updatedAt = httpData?.updatedAt;
		return viewModel;
	}
}
