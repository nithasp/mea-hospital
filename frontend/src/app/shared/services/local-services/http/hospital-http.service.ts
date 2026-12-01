import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { setFilter } from "@shared/functions/form.functions";
import { IBase, IData, IPageableData, IRecordCount } from "@shared/models/interfaces/base/IBase";
import { ICustomFilters, ICommonFilters} from "@shared/models/interfaces/base/IFilters";
import { IHospital } from "@shared/models/interfaces/http/IHospital";
import { HospitalPayload } from "@shared/models/payload/hospital.payload";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";
import _ from "lodash";

@Injectable()
export class HospitalHttpService {
	constructor(private baseHttpService: BaseHttpService) {}

	getAllHospital(filters: ICustomFilters = {}): Observable<IPageableData<IHospital>> {
		_.set(filters, "q.selectedIdOnTop", []);
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IHospital>>>(
				`hospitals`,
				ErrorHandlerEnum.CORP_SETUP_HOSPITAL_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

  getAllHospitalForDropdown(filters: ICommonFilters = {q:{}}): Observable<IPageableData<IHospital>> {
		_.set(filters, "q.selectedIdOnTop", [filters.q.selectedIdOnTop]);
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IHospital>>>(
				`hospitals`,
				ErrorHandlerEnum.CORP_SETUP_HOSPITAL_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	getHospital(hospitalId: string): Observable<IHospital> {
		return this.baseHttpService
			.getWrapper<IBase<IHospital>>(`hospitals/${hospitalId}`, ErrorHandlerEnum.CORP_SETUP_BUILDING_LIST)
			.pipe(map(response => response.data));
	}

	getHospitalCount(filters: ICustomFilters = {}): Observable<number> {
		return this.baseHttpService
			.get<IBase<IRecordCount>>(`hospitals-count`, setFilter(filters))
			.pipe(map(response => response.data?.count || 0));
	}

	addHospital(hospitalData: HospitalPayload): Observable<IHospital> {
		return this.baseHttpService.post<IBase<IHospital>>(`hospitals`, hospitalData).pipe(map(response => response.data));
	}

	getHospitalOverview(filters: ICustomFilters = {}): Observable<Array<IHospital>> {
		return this.baseHttpService
			.get<IBase<IData<IHospital>>>(`hospitals/overview`, setFilter(filters))
			.pipe(map(response => response.data.items));
	}

	getBothHospitalAndClinic(filters: ICustomFilters = {}): Observable<IPageableData<IHospital>> {
		if(filters?.["q"]?.["selectedIdOnTop"] && !Array.isArray(filters?.["q"]?.["selectedIdOnTop"])) {
			_.set(filters, "q.selectedIdOnTop", [filters["q"]["selectedIdOnTop"]]);
		} else {
			_.set(filters, "q.selectedIdOnTop", []);
		}

		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IHospital>>>(`mso`, ErrorHandlerEnum.CORP_SETUP_HOSPITAL_LIST, setFilter(filters))
			.pipe(map(response => response.data));
	}
}
