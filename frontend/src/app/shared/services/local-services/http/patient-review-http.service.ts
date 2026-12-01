import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IBase } from "@shared/models/interfaces/base/IBase";
import { setFilter } from "@shared/functions";

@Injectable()
export class PatientReviewHttpService {
	constructor(private baseHttpService: BaseHttpService) {}

  getAllergySeverity(pageConfig: any): Observable<any> {
		return this.baseHttpService
			.get<IBase<any>>(`patients/allergy/order-severity-level`, setFilter(pageConfig))
			.pipe(map(response => response?.data));
	}
}
