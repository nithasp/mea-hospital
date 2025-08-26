import { Observable, switchMap } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { setFilter } from "@shared/functions/form.functions";
import { IBase, IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { ICompany, IInstitution } from "@shared/models/interfaces/http/ICompany";
import { CompanyPayload } from "@shared/models/payload/company.payload";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";

@Injectable()
export class CompanyHttpService {
	constructor(private baseHttpService: BaseHttpService) {}

	getAllCompany(filter: ICustomFilters = {}): Observable<IPageableData<ICompany>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<ICompany>>>(
				`corp-companies`,
				ErrorHandlerEnum.CORP_SETUP_COMPANY_DETAILS,
				setFilter(filter)
			)
			.pipe(map(response => response.data));
	}

	getCompany(companyId: string): Observable<ICompany> {
		return this.baseHttpService
			.getWrapper<IBase<ICompany>>(`corp-company/${companyId}`, ErrorHandlerEnum.CORP_SETUP_COMPANY_DETAILS)
			.pipe(map(response => response.data));
	}

	getAllInstitution(filters: ICustomFilters = {}): Observable<IPageableData<IInstitution>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IInstitution>>>(
				`institutions`,
				ErrorHandlerEnum.CORP_SETUP_INSTITUTION_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	getFirstCompany(filters: ICustomFilters): Observable<ICompany> {
		return this.getAllCompany(filters).pipe(
			switchMap(response => {
				const firstCompanyId = response.items[0]?.idUlid;
				if (!firstCompanyId) {
					throw new Error("Company not found");
				}
				return this.getCompany(firstCompanyId);
			})
		);
	}

	addUpdateCompanyInfo(payload: CompanyPayload): Observable<ICompany> {
		return this.baseHttpService.post<IBase<ICompany>>(`corp-company`, payload).pipe(map(response => response.data));
	}
}
