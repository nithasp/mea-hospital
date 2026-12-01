import { Injectable } from "@angular/core";
import { setFilter } from "@shared/functions";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IIpdDoctorProgressNoteFilters } from "@shared/models/interfaces/filters/IIpdDoctorProgressNoteFilters";
import { IIpdDoctorProgressNoteTemplateFilters } from "@shared/models/interfaces/filters/IIpdDoctorProgressNoteTemplateFilters";
import { IIpdNurseProgressNoteFilters } from "@shared/models/interfaces/filters/IIpdNurseProgressNoteFilters";
import { IIpdNurseProgressNoteTemplateFilters } from "@shared/models/interfaces/filters/IIpdNurseProgressNoteTemplateFilters";
import { IIpdDoctorProgressNote } from "@shared/models/interfaces/http/IIpdDoctorProgressNote";
import { IIpdDoctorProgressNoteTemplate } from "@shared/models/interfaces/http/IIpdDoctorProgressNoteTemplate";
import { IIpdNurseProgressNote } from "@shared/models/interfaces/http/IIpdNurseProgressNote";
import { IIpdNurseProgressNoteTemplate } from "@shared/models/interfaces/http/IIpdNurseProgressNoteTemplate";
import { IpdDoctorProgressNoteTemplatePayload } from "@shared/models/payload/ipd-doctor-progress-note-template.payload";
import { IpdDoctorProgressNotePayload } from "@shared/models/payload/ipd-doctor-progress-note.payload";
import { IpdNurseProgressNoteTemplatePayload } from "@shared/models/payload/ipd-nurse-progress-note-template.payload";
import { IpdNurseProgressNotePayload } from "@shared/models/payload/ipd-nurse-progress-note.payload";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { Observable, map } from "rxjs";

@Injectable()
export class IpdProgressNoteHttpService {
	constructor(private _baseGatewayHttpService: BaseGatewayHttpService) {}

	getDoctorProgressNotes(filters: IIpdDoctorProgressNoteFilters): Observable<IDataV2<IIpdDoctorProgressNote>> {
		return this._baseGatewayHttpService
			.post<IBaseV2<IDataV2<IIpdDoctorProgressNote>>>(`progress-note/ipd/doctor/get`, filters)
			.pipe(map(response => response?.data));
	}

	getNurseProgressNotes(filters: IIpdNurseProgressNoteFilters): Observable<IDataV2<IIpdNurseProgressNote>> {
		return this._baseGatewayHttpService
			.post<IBaseV2<IDataV2<IIpdNurseProgressNote>>>(`progress-note/ipd/nurse/get`, filters)
			.pipe(map(response => response?.data));
	}

	getDoctorProgressNoteTemplates(
		filters: IIpdDoctorProgressNoteTemplateFilters
	): Observable<IDataV2<IIpdDoctorProgressNoteTemplate>> {
		return this._baseGatewayHttpService
			.post<IBaseV2<IDataV2<IIpdDoctorProgressNoteTemplate>>>(`progress-note/ipd/template/doctor/get`, filters)
			.pipe(map(response => response?.data));
	}

	getNurseProgressNoteTemplates(
		filters: IIpdNurseProgressNoteTemplateFilters
	): Observable<IDataV2<IIpdNurseProgressNoteTemplate>> {
		return this._baseGatewayHttpService
			.post<IBaseV2<IDataV2<IIpdNurseProgressNoteTemplate>>>(`progress-note/ipd/template/nurse/get`, filters)
			.pipe(map(response => response?.data));
	}

	addUpdateDoctorProgressNote(payload: Array<IpdDoctorProgressNotePayload>): Observable<string> {
		return this._baseGatewayHttpService
			.patch<IBaseV2<string>>(`progress-note/ipd/doctor`, payload)
			.pipe(map(response => response?.data));
	}

	addUpdateNurseProgressNote(payload: Array<IpdNurseProgressNotePayload>): Observable<string> {
		return this._baseGatewayHttpService
			.patch<IBaseV2<string>>(`progress-note/ipd/nurse`, payload)
			.pipe(map(response => response?.data));
	}

	addDoctorProgressNoteTemplate(payload: IpdDoctorProgressNoteTemplatePayload): Observable<string> {
		return this._baseGatewayHttpService
			.post<IBaseV2<string>>(`progress-note/ipd/template/doctor`, payload)
			.pipe(map(response => response?.data));
	}

	addNurseProgressNoteTemplate(payload: IpdNurseProgressNoteTemplatePayload): Observable<string> {
		return this._baseGatewayHttpService
			.post<IBaseV2<string>>(`progress-note/ipd/template/nurse`, payload)
			.pipe(map(response => response?.data));
	}

	updateDoctorProgressNoteTemplate(id: number, payload: IpdDoctorProgressNoteTemplatePayload): Observable<string> {
		return this._baseGatewayHttpService
			.patch<IBaseV2<string>>(`progress-note/ipd/template/doctor`, payload)
			.pipe(map(response => response?.data));
	}

	updateNurseProgressNoteTemplate(id: number, payload: IpdNurseProgressNoteTemplatePayload): Observable<string> {
		return this._baseGatewayHttpService
			.patch<IBaseV2<string>>(`progress-note/ipd/template/nurse`, payload)
			.pipe(map(response => response?.data));
	}

	deleteDoctorProgressNote(id: number): Observable<string> {
		return this._baseGatewayHttpService
			.delete<IBaseV2<string>>(`progress-note/ipd/doctor/${id}`)
			.pipe(map(response => response?.data));
	}

	deleteNurseProgressNote(id: number): Observable<string> {
		return this._baseGatewayHttpService
			.delete<IBaseV2<string>>(`progress-note/ipd/nurse/${id}`)
			.pipe(map(response => response?.data));
	}

	deleteDoctorProgressNoteTemplate(id: number): Observable<string> {
		return this._baseGatewayHttpService
			.delete<IBaseV2<string>>(`progress-note/ipd/template/doctor/${id}`)
			.pipe(map(response => response?.data));
	}

	deleteNurseProgressNoteTemplate(id: number): Observable<string> {
		return this._baseGatewayHttpService
			.delete<IBaseV2<string>>(`progress-note/ipd/template/nurse/${id}`)
			.pipe(map(response => response?.data));
	}

	printNurseProgressNote(filters: { print_th: boolean, patient_id: string }, appointmentNo: string): Observable<IBaseV2<{ pdf: any }>> {
		return this._baseGatewayHttpService.getPDFReport(`progress-note/ipd/print/${appointmentNo}`, setFilter(filters));
	}
}
