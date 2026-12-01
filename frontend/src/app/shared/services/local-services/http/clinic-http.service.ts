import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { setFilter } from "@shared/functions/form.functions";
import { IBase, IData, IPageableData, IRecordCount } from "@shared/models/interfaces/base/IBase";
import { ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { IClinic } from "@shared/models/interfaces/http/IClinic";
import { ClinicPayload } from "@shared/models/payload/clinic.payload";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";

@Injectable()
export class ClinicHttpService {
	constructor(private baseHttpService: BaseHttpService) {}

	getAllClinic(filters: ICustomFilters = {}): Observable<IPageableData<IClinic>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IClinic>>>(`clinics`, ErrorHandlerEnum.CORP_SETUP_CLINIC_LIST, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getClinic(clinicId: string): Observable<IClinic> {
		return this.baseHttpService.get<IBase<IClinic>>(`clinics/${clinicId}`).pipe(map(response => response.data));
	}

	getClinicCount(filters: ICustomFilters = {}): Observable<number> {
		return this.baseHttpService
			.get<IBase<IRecordCount>>(`clinics-count`, setFilter(filters))
			.pipe(map(response => response.data?.count || 0));
	}

	addClinic(clinicData: ClinicPayload): Observable<IClinic> {
		return this.baseHttpService.post<IBase<IClinic>>(`clinics`, clinicData).pipe(map(response => response.data));
	}

	getClinicOverview(filters: ICustomFilters = {}): Observable<Array<IClinic>> {
		return this.baseHttpService
			.get<IBase<IData<IClinic>>>(`clinics/overview`, setFilter(filters))
			.pipe(map(response => response.data.items));
	}
}
