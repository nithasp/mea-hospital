import { Injectable } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { IManageShortcutDialogV2Service } from "@shared/components/feature/search-shortcut-v2/shared/IManageShortcutDialogV2Service";
import {
	IIpdNurseProgressNoteTemplateForm,
	IpdNurseProgressNoteTemplateFormModel
} from "@shared/models/forms/ipd-nurse-progress-note-template.form";
import { IIpdNurseProgressNoteTemplateFilters } from "@shared/models/interfaces/filters/IIpdNurseProgressNoteTemplateFilters";
import { IpdNurseProgressNoteTemplatePayload } from "@shared/models/payload/ipd-nurse-progress-note-template.payload";

import { SearchShortcutV2ViewModel } from "@shared/models/view/search-shortcut-v2.view";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { IpdProgressNoteWrapperService } from "@shared/services/local-services/wrapper/ipd-progress-note-wrapper.service";
import { Observable } from "rxjs";

@Injectable()
export class NurseProgressNoteTableHelper
	implements IManageShortcutDialogV2Service<string, IIpdNurseProgressNoteTemplateForm>
{
	formCreate: FormGroup<IIpdNurseProgressNoteTemplateForm> = new FormGroup(new IpdNurseProgressNoteTemplateFormModel());

	constructor(
		private _IPDRequestStateService: IPDRequestStateService,
		private _ipdProgressNoteWrapperService: IpdProgressNoteWrapperService,
		private _authenticationService: AuthenticationService
	) {}

	getList(): Observable<SearchShortcutV2ViewModel[]> {
		const filters: IIpdNurseProgressNoteTemplateFilters = {
			page_no: 1,
			page_size: 9999999,
			nurse_uuid: this._authenticationService.currentUser.idUlid
		};

		return this._ipdProgressNoteWrapperService.getNurseProgressNoteTemplates(filters);
	}

	add(
		formValue: Partial<{
			id: number | null;
			subjective: string | null;
			objective: string | null;
			assessment: string | null;
			plan: string | null;
			NurseUuid: string | null;
			hospitalUuid: string | null;
			templateTitle: string | null;
		}>
	): Observable<string> {
		return this._ipdProgressNoteWrapperService.addNurseProgressNoteTemplate(
			IpdNurseProgressNoteTemplatePayload.mapFromFormModel({
				...formValue,
				nurseUuid: this._authenticationService.currentUser.idUlid,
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
			NurseUuid: string | null;
			hospitalUuid: string | null;
			templateTitle: string | null;
		}>
	): Observable<string> {
		return this._ipdProgressNoteWrapperService.updateNurseProgressNoteTemplate(
			id,
			IpdNurseProgressNoteTemplatePayload.mapFromFormModel({
				...formValue,
				nurseUuid: this._authenticationService.currentUser.idUlid,
				hospitalUuid: this._IPDRequestStateService.currentIPDAdmission?.hospital_uuid!
			})
		);
	}

	delete(id: number): Observable<string> {
		return this._ipdProgressNoteWrapperService.deleteNurseProgressNoteTemplate(id);
	}
}
