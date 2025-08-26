import { ChangeDetectorRef, Component, OnInit } from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { ProjectSetupStatisticResultForm } from "@shared/models/forms/project-setup-statistic-result-filters.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IDepartment } from "@shared/models/interfaces/http/IDepartment";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { CheckupProjectSetupWrapperService } from "@shared/services/local-services/wrapper/checkup-project-setup-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-statistic-result",
	templateUrl: "./statistic-result.component.html",
	styleUrl: "./statistic-result.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "checkupProjectSetup" }]
})
export class StatisticResultComponent extends BaseComponent implements OnInit {
	selectedLangs: any;
	public statisticResultFiltersForm: FormGroup<ProjectSetupStatisticResultForm> = new FormGroup(
		new ProjectSetupStatisticResultForm()
	);

	public languageValue = [
		{ name: "english", flagIcon: "flags-en", value: "en" },
		{ name: "thai", flagIcon: "flags-th", value: "th" }
	];
	public langtFormControl = new FormControl<number[] | null>(null);

	constructor(
		private translocoService: TranslocoService,
		private router: Router,
		private breadcrumpV2: BreadcrumbV2Helper,
		private utilityService: UtilityService,
		private masterDataService: MasterDataService,
		private companyWrapperService: CompanyWrapperService,
		private sharedWrapperService: SharedWrapperService,
		private cdr: ChangeDetectorRef,
		private opdWrapperService: OpdWrapperService,
		private checkUpProjectSetupWrapperService: CheckupProjectSetupWrapperService
	) {
		super();
	}

	private getEnumData() {
		let filters: any = {
			enum_type: EnumTypesApiEnum.CHECKUP_PE // TODO:: Need check with API
		};

		this.sharedWrapperService
			.getEnumType(filters)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					// console.log("check response", response);
					// TODO:: Need check with API
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	onLanguageSelect(selectedLang: any) {
		this.selectedLangs = selectedLang;
	}
	ngOnInit(): void {
		this.selectedLangs = this.languageValue[0];
		this.getEnumData();
	}

	protected departmentSelectionChanges(datas: Array<AutoCompleteOption<IDepartment>>): void {
		// console.log("check datas", datas);
	}

	protected departmentListApi = (filters: ICommonFiltersV2) => {
		filters.search_in = "department_code,department_name";
		return this.checkUpProjectSetupWrapperService.getDepartmentAutocompleteOptions(filters);
	};

	protected generateReport(): void {
		//  generateStatisticResult
	}
}
