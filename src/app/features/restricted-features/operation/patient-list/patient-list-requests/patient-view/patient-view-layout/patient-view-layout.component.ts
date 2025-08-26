import { finalize, Subject } from "rxjs";

import { Location } from "@angular/common";
import { Component, OnInit } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { ORRequestStatusEnum, ORScheduleStatusEnum } from "@shared/enums/or-request.enum";
import { ORReviewsViewModel } from "@shared/models/view/or-reviews.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { ORRequestStateService } from "@shared/services/local-services/state/or-request-state.service";
import { ORPatientListWrapperService } from "@shared/services/local-services/wrapper/or-patient-list-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-patient-view-layout",
	templateUrl: "./patient-view-layout.component.html",
	styleUrls: ["./patient-view-layout.component.scss"]
})
export class PatientViewLayoutComponent extends BaseComponent implements OnInit {
	public checkInListener$: Subject<{ callAPI: boolean }> = new Subject<{ callAPI: boolean }>();

	public showCheckIn: boolean = false;
	public showDischarge: boolean = true;
	public isCheckInLoading: boolean = false;
	public isLoading: boolean = false;
	public requestId: number;
	public orReviewsViewModel: ORReviewsViewModel;
	public patientJourneyHistory: AutoCompleteOption<any>[] = [];
	public activeMenu: string;

	constructor(
		private breadcrumpV2: BreadcrumbV2Helper,
		private translocoService: TranslocoService,
		private orPatientListWrapperService: ORPatientListWrapperService,
		private activateRoute: ActivatedRoute,
		private sharedWrapperService: SharedWrapperService,
		private utilityService: UtilityService,
		private oRRequestStateService: ORRequestStateService,
		private location: Location
	) {
		super();
	}

	ngOnInit(): void {
		this.getEnumData();
		this.activateRoute.params.pipe(this.pickUntil()).subscribe((params: any) => {
			this.requestId = params.id;
			this.fetchOrRequestData();
		});

		this.oRRequestStateService._currentORrequest$.pipe(this.pickUntil()).subscribe(res => {
			if (res) this.orReviewsViewModel = res;
		});

		this.setBreadcrumbV2();
	}

	private fetchOrRequestData() {
		this.isLoading = true;
		this.orPatientListWrapperService
			.getORReviewById(this.requestId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					this.oRRequestStateService.setCurrentORrequest(res);

					this.showCheckIn =
						res.or_request_status == ORRequestStatusEnum.scheduled &&
						res.schedule_status?.name !== ORScheduleStatusEnum.PENDING_CHECK_IN;

					if (res.or_request_status === ORRequestStatusEnum.completed) {
						this.showDischarge = false;
					} else if (res.schedule_status?.name !== ORScheduleStatusEnum.PENDING_CHECK_IN) {
						this.showDischarge = false;
					} else {
						this.showDischarge = true;
					}
				}
			});
	}

	private getEnumData() {
		let filters: any = {
			enum_type: EnumTypesApiEnum.OR_REQUEST_SCHEDULE_STATUS
		};

		this.sharedWrapperService
			.getEnumType(filters)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.patientJourneyHistory = response;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	onCheckIn() {
		this.isCheckInLoading = true;
		const payload = {
			status: this.patientJourneyHistory?.find(x => x.value === ORScheduleStatusEnum.PENDING_CHECK_IN)?.id
		};
		this.orPatientListWrapperService
			.orRequestCheckIn(this.orReviewsViewModel.id, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isCheckInLoading = false))
			)
			.subscribe({
				next: res => {
					this.fetchOrRequestData();
					const confirmedMessage = this.translocoService.translate("or_scheduled_checked_in_msg", {}, "operation");
					this.utilityService.showSnackBarCloseLabel(confirmedMessage);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private setBreadcrumbV2(): void {
		this.breadcrumpV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("patient_list", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("operation", {}, "breadcrumb"),
					url: "operation/operation/patient-list/"
				},
				{
					label: this.translocoService.selectTranslate("patient_list", {}, "breadcrumb"),
					url: "operation/operation/patient-list/"
				},
				{
					label: this.translocoService.selectTranslate("request", {}, "breadcrumb"),
					url: "operation/operation/patient-list/request"
				}
			]
		});
	}

	public saveAll() {
		const currentUrl = this.location.path().split("/");
		if (currentUrl.includes("or-request")) {
			this.orPatientListWrapperService.emitSaveAllOperation();
		}
	}
}
