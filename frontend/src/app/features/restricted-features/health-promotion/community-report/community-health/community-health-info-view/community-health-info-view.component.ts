import { AfterViewInit, Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { CommunityHealthTabEnum } from "@shared/enums/community-health-tab.enum";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { HealthCareWrapperService } from "../../../core/services/wrapper/health-care-wrapper.service";
import { EmployeeForm } from "../../../core/models/forms/employee.form";
import { IEmployeeExercise, IEmployeeHealth, IEmployeeRedeemReward } from "../../../core/interfaces/http/IEmployee";

@Component({
	selector: "app-community-health-info-view",
	templateUrl: "./community-health-info-view.component.html",
	styleUrls: ["./community-health-info-view.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})
export class CommunityHealthInfoViewComponent extends BaseComponent implements OnInit, AfterViewInit {
	listTab: any[] = [];

	activeTab: CommunityHealthTabEnum = CommunityHealthTabEnum.EXERCISE_INFORMATION;
	prevActiveTab: CommunityHealthTabEnum = CommunityHealthTabEnum.EXERCISE_INFORMATION;
	communityHealthTabEnum = CommunityHealthTabEnum;

	formGroupEmp: FormGroup<any>;

	isProcessing: boolean = false;
	isViewMode: boolean = false;
	isEditMode: boolean = false;

	seasonId: string | null = null;

	exerciseData: IEmployeeExercise[] = [];
	surveyData: IEmployeeExercise[] = [];
  happyData: IEmployeeExercise[] = [];
	healthData: IEmployeeHealth[] = [];
	redeemRewardData: IEmployeeRedeemReward[] = [];

	constructor(
		private fb: FormBuilder,
		private router: Router,
		private healthCareWrapperService: HealthCareWrapperService,
		private route: ActivatedRoute,
		private utilityService: UtilityService
	) {
		super();
	}
	ngOnInit() {
		this.handleParams();
		this.handleRouteData();
		this.formGroupEmp = this.fb.group<EmployeeForm>(new EmployeeForm());
		this.getEmployeeInfo();
	}

	ngAfterViewInit() {
		const tabs = [
			{
				key: CommunityHealthTabEnum.EXERCISE_INFORMATION,
				name: "exercise_information"
			},
			{
				key: CommunityHealthTabEnum.HEALTH_INFORMATION,
				name: "health_information"
			},
			{
				key: CommunityHealthTabEnum.REDEMPTION_INFORMATION,
				name: "redemption_information"
			}
		];

		if (!this.isViewMode || this.isEditMode) {
			tabs.splice(tabs.length - 1, 1);
		}
		this.listTab = tabs;
	}

	getEmployeeInfo() {
		if (this.activeTab === CommunityHealthTabEnum.EXERCISE_INFORMATION) {
			this.healthCareWrapperService
				.getViewExercise(this.seasonId)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: response => {
						this.formGroupEmp.patchValue(response?.items);
						this.exerciseData = response.items.list?.map((item: IEmployeeExercise, index: number) => {
							return { ...item, index: index + 1 };
						});
						this.surveyData = response.items.surveyList?.map((item: IEmployeeExercise, index: number) => {
							return { ...item, index: index + 1 };
						});
            this.happyData = response.items.happyList?.map((item: IEmployeeExercise, index: number) => {
							return { ...item, index: index + 1 };
						});
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
					}
				});
		}

		if (this.activeTab === CommunityHealthTabEnum.HEALTH_INFORMATION) {
			this.healthCareWrapperService
				.getViewHealth(this.seasonId)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: response => {
						this.formGroupEmp.patchValue(response?.items);
						this.healthData = response.items.list?.map((item: IEmployeeHealth, index: number) => {
							return { ...item, index: index + 1 };
						});
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
					}
				});
		}

		if (this.activeTab === CommunityHealthTabEnum.REDEMPTION_INFORMATION) {
			this.healthCareWrapperService
				.getViewRedeemReward(this.seasonId)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: response => {
						this.formGroupEmp.patchValue(response?.items);
						this.redeemRewardData = response.items.list?.map((item: IEmployeeRedeemReward, index: number) => {
							return { ...item, index: index + 1 };
						});
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
					}
				});
		}
	}

	handleRouteData() {
		this.isViewMode = this.route.snapshot.data["isViewMode"];
		this.isEditMode = this.route.snapshot.data["isEditMode"];
	}

	handleParams() {
		this.seasonId = this.route.snapshot.paramMap.get("id") || null;
	}

	handleClickTab(key: CommunityHealthTabEnum) {
		this.activeTab = key;
		if (this.prevActiveTab !== key) {
			this.getEmployeeInfo();
		}
		this.prevActiveTab = key;
	}

	handleClickBack() {
		this.router.navigate(["/health-promotion/community-report/community-health"]);
	}
}
