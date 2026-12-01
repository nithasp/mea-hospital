import { Injectable } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { IManageShortcutDialogV2Service } from "@shared/components/feature/search-shortcut-v2/shared/IManageShortcutDialogV2Service";
import {
	IIpdDoctorProgressNoteTemplateForm,
	IpdDoctorProgressNoteTemplateFormModel
} from "@shared/models/forms/ipd-doctor-progress-note-template.form";
import { IIpdDoctorProgressNoteTemplateFilters } from "@shared/models/interfaces/filters/IIpdDoctorProgressNoteTemplateFilters";
import { IpdDoctorProgressNoteTemplatePayload } from "@shared/models/payload/ipd-doctor-progress-note-template.payload";
import { SearchShortcutV2ViewModel } from "@shared/models/view/search-shortcut-v2.view";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { IpdProgressNoteWrapperService } from "@shared/services/local-services/wrapper/ipd-progress-note-wrapper.service";
import { Observable } from "rxjs";

@Injectable()
export class DoctorProgressNoteCardHelper
	implements IManageShortcutDialogV2Service<string, IIpdDoctorProgressNoteTemplateForm>
{
	formCreate: FormGroup<IIpdDoctorProgressNoteTemplateForm> = new FormGroup(
		new IpdDoctorProgressNoteTemplateFormModel()
	);

	constructor(
		private _IPDRequestStateService: IPDRequestStateService,
		private _ipdProgressNoteWrapperService: IpdProgressNoteWrapperService,
		private _authenticationService: AuthenticationService
	) {}

	getList(): Observable<SearchShortcutV2ViewModel[]> {
		const filters: IIpdDoctorProgressNoteTemplateFilters = {
			page_no: 1,
			page_size: 9999999,
			doctor_uuid: this._authenticationService.currentUser.idUlid
		};

		return this._ipdProgressNoteWrapperService.getDoctorProgressNoteTemplates(filters);
	}

	add(
		formValue: Partial<{
			id: number | null;
			subjective: string | null;
			objective: string | null;
			assessment: string | null;
			plan: string | null;
			doctorUuid: string | null;
			hospitalUuid: string | null;
			templateTitle: string | null;
		}>
	): Observable<string> {
		return this._ipdProgressNoteWrapperService.addDoctorProgressNoteTemplate(
			IpdDoctorProgressNoteTemplatePayload.mapFromFormModel({
				...formValue,
				doctorUuid: this._authenticationService.currentUser.idUlid,
				hospitalUuid: this._IPDRequestStateService.currentIPDAdmission?.hospital_uuid!
			})
		);
	}

	update(
		id: number,
		formValue: Partial<{
			id: number | null;
			subjective: string | null;
			objective: string | null;
			assessment: string | null;
			plan: string | null;
			doctorUuid: string | null;
			hospitalUuid: string | null;
			templateTitle: string | null;
		}>
	): Observable<string> {
		return this._ipdProgressNoteWrapperService.updateDoctorProgressNoteTemplate(
			id,
			IpdDoctorProgressNoteTemplatePayload.mapFromFormModel({
				...formValue,
				doctorUuid: this._authenticationService.currentUser.idUlid,
				hospitalUuid: this._IPDRequestStateService.currentIPDAdmission?.hospital_uuid!
			})
		);
	}

	delete(id: number): Observable<string> {
		return this._ipdProgressNoteWrapperService.deleteDoctorProgressNoteTemplate(id);
	}
}
