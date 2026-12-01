import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { HealthCareWrapperService } from "../../core/services/wrapper/health-care-wrapper.service";
import { HealthTeamForm, HealthTeamFormModel } from "../../core/models/forms/health-team.form";
import { IHealthTeam } from "../../core/interfaces/http/ITeam";
import { finalize } from "rxjs";

@Component({
	selector: "app-health-team-detail-tab-view",
	templateUrl: "./health-team-detail-tab-view.component.html",
	styleUrls: ["./health-team-detail-tab-view.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})
export class HealthTeamDetailTabViewComponent extends BaseComponent implements OnInit {
	isLoading: boolean = false;
	formGroupHealthTeam: FormGroup<HealthTeamForm>;
	columns: any = [];

	teamId: string | number | null;
	teamUserInfo: IHealthTeam[] = [];

	constructor(
		private fb: FormBuilder,
		private healthCareWrapperService: HealthCareWrapperService,
		private route: ActivatedRoute,
		private utilityService: UtilityService,
		private translocoService: TranslocoService
	) {
		super();
	}

	ngOnInit() {
		this.handleParams();
		this.setTableConfig();
		this.formGroupHealthTeam = this.fb.group<HealthTeamForm>(new HealthTeamForm());
		this.getEmployeeInfo();
	}

	getEmployeeInfo() {
		this.isLoading = true;
		this.healthCareWrapperService
			.getTeamDetail(this.teamId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.formGroupHealthTeam.patchValue(HealthTeamFormModel.mapFromViewModel(response?.items as IHealthTeam));
					this.teamUserInfo = response.items?.user;
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
				}
			});
	}

	handleParams() {
		this.teamId = this.route.snapshot.paramMap.get("teamId") || null;
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("Number", {}, "healthPromotion"),
				valueFieldPath: ["index"],
				fieldId: "index",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("department", {}, "healthPromotion"),
				valueFieldPath: ["department"],
				fieldId: "department"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Departments", {}, "healthPromotion"),
				valueFieldPath: ["division"],
				fieldId: "division"
			},
			{
				columnLabel: this.translocoService.selectTranslate("employee_name", {}, "healthPromotion"),
				valueFieldPath: ["name"],
				fieldId: "name"
			},
			{
				columnLabel: this.translocoService.selectTranslate("healthy_score", {}, "healthPromotion"),
				valueFieldPath: ["healthy_score"],
				fieldId: "healthy_score"
			}
		];
	}
}
