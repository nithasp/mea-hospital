import { Observable, of, tap } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { IClinic } from "@shared/models/interfaces/http/IClinic";
import { CompanyPayload } from "@shared/models/payload/company.payload";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { CompanyStateService } from "@shared/services/global-services/state/company-state.service";
import { CompanyHttpService } from "@shared/services/local-services/http/company-http.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ICompany } from "@shared/models/interfaces/http/ICompany";

@Injectable()
export class CompanyWrapperService {
	constructor(
		private companyHttpService: CompanyHttpService,
		private companyStateService: CompanyStateService,
		private autocompleteService: AutocompleteService
	) {}

	getFirstCompanyDetails(forceReload = false, filters: ICustomFilters = {}): Observable<CompanyViewModel> {
		if (this.companyStateService.company && !forceReload) {
			return of(this.companyStateService.company);
		} else {
			return this.companyHttpService.getFirstCompany(filters).pipe(
				map(response => CompanyViewModel.mapFromHttpModel(response)),
				tap(response => this.companyStateService.setCompany(response))
			);
		}
	}

  getAllCompaniesForAutoComplete(filters: ICustomFilters = {}): Observable<Array<AutoCompleteOption<ICompany>>> {
		return this.autocompleteService.getAutocompleteOptions<ICompany>(
			this.companyHttpService.getAllCompany(filters),
			item => AutoCompleteOption.mapData<ICompany>(item, ["idUlid"], ["title"])
		);
	}

	addUpdateCompanyInfo(payload: CompanyPayload): Observable<CompanyViewModel> {
		return this.companyHttpService
			.addUpdateCompanyInfo(payload)
			.pipe(map(response => CompanyViewModel.mapFromHttpModel(response)));
	}

	getAllInstitutionForAutoComplete(filters: ICustomFilters = {}): Observable<Array<AutoCompleteOption<IClinic>>> {
		return this.autocompleteService.getAutocompleteOptions<IClinic>(
			this.companyHttpService.getAllInstitution(filters),
			item => AutoCompleteOption.mapData<IClinic>(item, ["idUlid"], ["title"])
		);
	}
}
