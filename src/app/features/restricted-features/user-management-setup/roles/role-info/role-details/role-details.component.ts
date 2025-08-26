import { AfterViewInit, ChangeDetectorRef, Component, Input, OnChanges, OnInit, SimpleChanges } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { RoleForm, RoleFormModel } from "@shared/models/forms/role.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { RoleViewModel } from "@shared/models/view/role.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { RoleWrapperService } from "@shared/services/local-services/wrapper/role-wrapper.service";
import { TeamWrapperService } from "@shared/services/local-services/wrapper/team-wrapper.service";

@Component({
	selector: "app-role-details",
	templateUrl: "./role-details.component.html",
	styleUrls: ["./role-details.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "userManagementSetup" }]
})
export class RoleDetailsComponent extends BaseComponent implements OnInit, OnChanges, AfterViewInit {
	@Input() isEditMode: boolean = false;
	@Input() roleDetails: RoleViewModel;

	companyDetail: CompanyViewModel;
	roleFormGroup: FormGroup<RoleForm>;

	constructor(
		private fb: FormBuilder,
		private route: ActivatedRoute,
		private router: Router,
		private authenticationService: AuthenticationService,
		private teamWrapperService: TeamWrapperService,
		private roleWrapperService: RoleWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private changeDetectorRef: ChangeDetectorRef,
		private formService: FormService,
		private companyWrapperService: CompanyWrapperService
	) {
		super();
	}

	teams = (pageConfig: ICommonFilters, search: string) => {
		if(pageConfig.q.selectedIdOnTop && !Array.isArray(pageConfig.q.selectedIdOnTop)) {
			pageConfig.q.selectedIdOnTop = [pageConfig.q.selectedIdOnTop];
		}
		if(!pageConfig.q.selectedIdOnTop) pageConfig.q.selectedIdOnTop = [];
		return this.teamWrapperService.getAllTeamAutoComplete(pageConfig);
	};

	ngOnInit() {
		this.initializeForm();
		this.getCompanyDetails();
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["roleDetails"] && changes["roleDetails"].currentValue) {
			this.initializeForm();
			this.roleFormGroup.patchValue(RoleFormModel.mapFromViewModel(this.roleDetails));
			this.formService.setInitialFormValue(this.roleFormGroup.value);
		}
	}

	ngAfterViewInit() {
		this.changeDetectorRef.detectChanges();
	}

	initializeForm() {
		if (this.roleFormGroup) {
			return;
		}
		this.roleFormGroup = this.fb.group<RoleForm>(new RoleForm());
	}

	getCompanyDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: data => {
					this.companyDetail = data;
					this.roleFormGroup?.patchValue({
						companyId: data.idUlid
					});
				}
			});
	}
}
