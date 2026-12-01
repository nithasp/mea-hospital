import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { setFilter } from "@shared/functions/form.functions";

import { IBase, IPageableData } from "../../interfaces/base/IBase";
import { IReferralWelfare } from "../../interfaces/base/IFilters";
import { IDropdownItem } from "../../interfaces/http/IDropdownItem";
import { IMedicalTreatmentRight } from "../../interfaces/http/IMedicalTreatmentRight";
import { AddTreatmentRightPayload } from "../../models/payloads/treatmentRight.payload";

import { ModuleHttpService } from "./module-http.service";

@Injectable()
export class TreatmentRightHttpService {
	constructor(private baseHttpService: ModuleHttpService) {}

	getRights(): Observable<IPageableData<IDropdownItem>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IDropdownItem>>>(`master/list-rights`)
			.pipe(map(response => response.data));
	}

	getRightTypes(): Observable<IPageableData<IDropdownItem>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IDropdownItem>>>(`master/list-type-rights`)
			.pipe(map(response => response.data));
	}

	getAllTreatmentRight(filters: IReferralWelfare = {}): Observable<IPageableData<IMedicalTreatmentRight>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IMedicalTreatmentRight>>>(
				`master/list-referral-welfare`,
				ErrorHandlerEnum.CORP_SETUP_HOSPITAL_LIST, // TODO: check what enum use for?
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	addTreatmentRight(payload: AddTreatmentRightPayload): Observable<IMedicalTreatmentRight> {
		return this.baseHttpService
			.post<IBase<IMedicalTreatmentRight>>(`master/add-referral-welfare`, payload)
			.pipe(map(response => response.data));
	}

	// detachTreatmentRight(id: string, payload: AddTreatmentRightPayload): Observable<string> {
	// 	return this.baseHttpService.patch<string>(`master/delete-referral-welfare/${id}`, payload);
	// }
}
