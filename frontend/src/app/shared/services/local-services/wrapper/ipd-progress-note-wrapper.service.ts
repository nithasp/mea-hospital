import { Injectable } from "@angular/core";
import { IpdProgressNoteHttpService } from "../http/ipd-progress-note-http.service";
import { IpdDoctorProgressNotePayload } from "@shared/models/payload/ipd-doctor-progress-note.payload";
import { Observable, map } from "rxjs";
import { IIpdDoctorProgressNoteFilters } from "@shared/models/interfaces/filters/IIpdDoctorProgressNoteFilters";
import {
	IIpdDoctorProgressNoteView,
	IpdDoctorProgressNoteViewModel
} from "@shared/models/view/ipd-doctor-progress-note.view";
import { IIpdDoctorProgressNoteTemplateFilters } from "@shared/models/interfaces/filters/IIpdDoctorProgressNoteTemplateFilters";
import {
	IIpdDoctorProgressNoteTemplateView,
	IpdDoctorProgressNoteTemplateViewModel
} from "@shared/models/view/ipd-doctor-progress-note-template.view";
import { SearchShortcutV2ViewModel } from "@shared/models/view/search-shortcut-v2.view";
import { IpdDoctorProgressNoteTemplateFormModel } from "@shared/models/forms/ipd-doctor-progress-note-template.form";
import { IpdDoctorProgressNoteTemplatePayload } from "@shared/models/payload/ipd-doctor-progress-note-template.payload";
import { IIpdNurseProgressNoteFilters } from "@shared/models/interfaces/filters/IIpdNurseProgressNoteFilters";
import {
	IIpdNurseProgressNoteView,
	IpdNurseProgressNoteViewModel
} from "@shared/models/view/ipd-nurse-progress-note.view";
import { IpdNurseProgressNotePayload } from "@shared/models/payload/ipd-nurse-progress-note.payload";
import { IIpdNurseProgressNoteTemplateFilters } from "@shared/models/interfaces/filters/IIpdNurseProgressNoteTemplateFilters";
import { IpdNurseProgressNoteTemplatePayload } from "@shared/models/payload/ipd-nurse-progress-note-template.payload";
import {
	IIpdNurseProgressNoteTemplateView,
	IpdNurseProgressNoteTemplateViewModel
} from "@shared/models/view/ipd-nurse-progress-note-template.view";
import { IpdNurseProgressNoteTemplateFormModel } from "@shared/models/forms/ipd-nurse-progress-note-template.form";
import { IBaseV2 } from "@shared/models/interfaces/base/IBaseV2";

@Injectable()
export class IpdProgressNoteWrapperService {
	constructor(private _ipdProgressNoteHttpService: IpdProgressNoteHttpService) {}

	getDoctorProgressNotes(filters: IIpdDoctorProgressNoteFilters): Observable<Array<IIpdDoctorProgressNoteView>> {
		return this._ipdProgressNoteHttpService.getDoctorProgressNotes(filters).pipe(
			map(response => {
				if (!response?.content.length) return [];
				const formattedContent = response?.content.map(item => IpdDoctorProgressNoteViewModel.mapFromHttpModel(item));
				return formattedContent;
			})
		);
	}

	getNurseProgressNotes(filters: IIpdNurseProgressNoteFilters): Observable<Array<IIpdNurseProgressNoteView>> {
		return this._ipdProgressNoteHttpService.getNurseProgressNotes(filters).pipe(
			map(response => {
				if (!response?.content.length) return [];
				const formattedContent = response?.content.map(item => IpdNurseProgressNoteViewModel.mapFromHttpModel(item));
				return formattedContent;
			})
		);
	}

	getDoctorProgressNoteTemplates(filters: IIpdDoctorProgressNoteTemplateFilters) {
		return this._ipdProgressNoteHttpService.getDoctorProgressNoteTemplates(filters).pipe(
			map(response => {
				if (!response?.content.length) return [];
				const formattedContent = response?.content.map(item =>
					SearchShortcutV2ViewModel.mapFormViewModel<IIpdDoctorProgressNoteTemplateView>(
						IpdDoctorProgressNoteTemplateViewModel.mapFromHttpModel(item),
						IpdDoctorProgressNoteTemplateFormModel.mapFromViewModel,
						"id",
						"templateTitle"
					)
				);
				return formattedContent;
			})
		);
	}

	getNurseProgressNoteTemplates(
		filters: IIpdNurseProgressNoteTemplateFilters
	): Observable<SearchShortcutV2ViewModel<any>[]> {
		return this._ipdProgressNoteHttpService.getNurseProgressNoteTemplates(filters).pipe(
			map(response => {
				if (!response?.content.length) return [];
				const formattedContent = response?.content.map(item =>
					SearchShortcutV2ViewModel.mapFormViewModel<IIpdNurseProgressNoteTemplateView>(
						IpdNurseProgressNoteTemplateViewModel.mapFromHttpModel(item),
						IpdNurseProgressNoteTemplateFormModel.mapFromViewModel,
						"id",
						"templateTitle"
					)
				);
				return formattedContent;
			})
		);
	}

	addUpdateDoctorProgressNote(payload: Array<IpdDoctorProgressNotePayload>): Observable<string> {
		return this._ipdProgressNoteHttpService.addUpdateDoctorProgressNote(payload);
	}

	addUpdateNurseProgressNote(payload: Array<IpdNurseProgressNotePayload>): Observable<string> {
		return this._ipdProgressNoteHttpService.addUpdateNurseProgressNote(payload);
	}

	deleteDoctorProgressNote(id: number): Observable<string> {
		return this._ipdProgressNoteHttpService.deleteDoctorProgressNote(id);
	}

	deleteNurseProgressNote(id: number): Observable<string> {
		return this._ipdProgressNoteHttpService.deleteNurseProgressNote(id);
	}

	addDoctorProgressNoteTemplate(payload: IpdDoctorProgressNoteTemplatePayload): Observable<string> {
		return this._ipdProgressNoteHttpService.addDoctorProgressNoteTemplate(payload);
	}

	addNurseProgressNoteTemplate(payload: IpdNurseProgressNoteTemplatePayload): Observable<string> {
		return this._ipdProgressNoteHttpService.addNurseProgressNoteTemplate(payload);
	}

	updateDoctorProgressNoteTemplate(id: number, payload: IpdDoctorProgressNoteTemplatePayload): Observable<string> {
		return this._ipdProgressNoteHttpService.updateDoctorProgressNoteTemplate(id, payload);
	}

	updateNurseProgressNoteTemplate(id: number, payload: IpdNurseProgressNoteTemplatePayload): Observable<string> {
		return this._ipdProgressNoteHttpService.updateNurseProgressNoteTemplate(id, payload);
	}

	deleteDoctorProgressNoteTemplate(id: number): Observable<string> {
		return this._ipdProgressNoteHttpService.deleteDoctorProgressNoteTemplate(id);
	}

	deleteNurseProgressNoteTemplate(id: number): Observable<string> {
		return this._ipdProgressNoteHttpService.deleteNurseProgressNoteTemplate(id);
	}

	printNurseProgressNote(
		filters: { print_th: boolean, patient_id: string },
		appointmentNo: string
	): Observable<
		IBaseV2<{
			pdf: any;
		}>
	> {
		return this._ipdProgressNoteHttpService.printNurseProgressNote(filters, appointmentNo);
	}
}
