import { IIpdDoctorProgressNoteTemplate } from "../interfaces/http/IIpdDoctorProgressNoteTemplate";

export interface IIpdDoctorProgressNoteTemplateView {
	id: number | null;
	subjective: string | null;
	objective: string | null;
	assessment: string | null;
	plan: string | null;
	doctorUuid: string | null;
	hospitalUuid: string | null;
  templateTitle: string | null;
}

export class IpdDoctorProgressNoteTemplateViewModel implements IIpdDoctorProgressNoteTemplateView {
	id: number | null;
	subjective: string | null;
	objective: string | null;
	assessment: string | null;
	plan: string | null;
	doctorUuid: string | null;
	hospitalUuid: string | null;
  templateTitle: string | null;

	static mapFromHttpModel(httpData: IIpdDoctorProgressNoteTemplate): IIpdDoctorProgressNoteTemplateView {
		const viewData: IIpdDoctorProgressNoteTemplateView = new IpdDoctorProgressNoteTemplateViewModel();

		viewData.id = httpData.id;
		viewData.subjective = httpData.subjective;
		viewData.objective = httpData.objective;
		viewData.assessment = httpData.assessment;
		viewData.plan = httpData.plan;
		viewData.doctorUuid = httpData.doctor_uuid;
		viewData.hospitalUuid = httpData.hospital_uuid;
		viewData.templateTitle = httpData.template_title;

		return viewData;
	}
}
