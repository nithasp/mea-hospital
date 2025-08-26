import { IIpdNurseProgressNoteTemplate } from "../interfaces/http/IIpdNurseProgressNoteTemplate";

export interface IIpdNurseProgressNoteTemplateView {
	id: number | null;
	focus: string | null;
	assessment: string | null;
	intervention: string | null;
	evaluation: string | null;
	nurseUuid: string | null;
	hospitalUuid: string | null;
	templateTitle: string | null;
}

export class IpdNurseProgressNoteTemplateViewModel implements IIpdNurseProgressNoteTemplateView {
	id: number | null;
	focus: string | null;
	assessment: string | null;
	intervention: string | null;
	evaluation: string | null;
	nurseUuid: string | null;
	hospitalUuid: string | null;
	templateTitle: string | null;

	static mapFromHttpModel(httpData: IIpdNurseProgressNoteTemplate): IIpdNurseProgressNoteTemplateView {
		const viewData: IIpdNurseProgressNoteTemplateView = new IpdNurseProgressNoteTemplateViewModel();

		viewData.id = httpData.id;
		viewData.focus = httpData.focus;
		viewData.assessment = httpData.assessment;
		viewData.intervention = httpData.intervention;
		viewData.evaluation = httpData.evaluation;
		viewData.nurseUuid = httpData.nurse_uuid;
		viewData.hospitalUuid = httpData.hospital_uuid;
		viewData.templateTitle = httpData.template_title;

		return viewData;
	}
}
