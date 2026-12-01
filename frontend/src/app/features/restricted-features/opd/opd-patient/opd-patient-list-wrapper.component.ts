import { skip, takeUntil } from "rxjs";
import { RequestPatientDocDialogComponent } from "src/app/shared/components/feature/request-patient-doc-dialog/request-patient-doc-dialog.component";

import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Data } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { DIALOG_WIDTH_LG } from "@shared/constants/utility";
import { OpdListTypeEnum } from "@shared/enums/listing-tab-type.enum";
import { OpdStaffType } from "@shared/enums/opd-staff.type";
import { getLocalUTCEndDateTime, getLocalUTCStartDateTime } from "@shared/functions/date.functions";
import { getCurrentNursingStation } from "@shared/functions/utility.functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { ITabConfig } from "@shared/models/interfaces/computed/ITabConfig";
import { IOpdPatientCounts } from "@shared/models/interfaces/http/IAppointment";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { CompanyStateService } from "@shared/services/global-services/state/company-state.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";

import { OpdSharedService } from "./opd-shared.service";

// TODO:: be confirmed with status
export enum QueueStatusEnum {
	WAIT_FOR_NURSE = "Nurse Checked In",
	WAIT_FOR_DOCTOR = "Doctor Checked In",
	MISSED = "Cancelled",
	NOT_YET_CHECKED_IN = "Checked In"
}

export enum QueueLabelEnum {
	WAIT_FOR_NURSE = "Wait for Nurse",
	WAIT_FOR_DOCTOR = "Wait for Doctor",
	MISSED = "Missed",
	NOT_YET_CHECKED_IN = "Not yet check-in"
}

@Component({
	selector: "app-opd-patient-list-wrapper",
	templateUrl: "./opd-patient-list-wrapper.component.html",
	styleUrls: ["./opd-patient-list-wrapper.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class OpdPatientListWrapperComponent extends BaseComponent implements OnInit {
	organizationId: string;
	currentOpdStaffType: string;
	currentStaffId: string;
	filterConfig: ICommonFilters = {
		q: {
			filters: {
				fromVisitDatetime: getLocalUTCStartDateTime(),
				toVisitDatetime: getLocalUTCEndDateTime()
			}
		}
	};
	currentStaffType: string;
	isSuperAdmin = false;
	currentUserIdUlid: string;

	defaultListingTabs: ITabConfig<OpdListTypeEnum>[] = [
		{
			tabName: OpdListTypeEnum.ALL_PATIENTS,
			count: 0,
			icon: "all-patient",
			path: "./all-patients"
		},
		{
			tabName: OpdListTypeEnum.IN_PROGRESS,
			count: 0,
			icon: "doctor",
			path: "./in-progress"
		},
		{
			tabName: OpdListTypeEnum.WAITING_COMPLETE,
			count: 0,
			icon: "stop-watch",
			path: "./waiting-complete"
		},
		{
			tabName: OpdListTypeEnum.COMPLETED,
			count: 0,
			icon: "completed-queue",
			path: "./completed"
		}
	];
	listingTabs = [] as ITabConfig<OpdListTypeEnum>[];
	patientListResponse: any;
	queueInfoCounts: { label: string; count: number }[] = [];
	isQCountLoading: boolean = true;

	constructor(
		private companyStateService: CompanyStateService,
		private opdWrapperService: OpdWrapperService,
		private activatedRoute: ActivatedRoute,
		private matDialog: MatDialog,
		private companyWrapperService: CompanyWrapperService,
		private utilityService: UtilityService,
		private authenticationService: AuthenticationService,
		private OPDRequestStateService: OPDRequestStateService,
		private sharedPatientResponseService: OpdSharedService,
		private cdf: ChangeDetectorRef
	) {
		super();
		this.handleRouteData();
	}

	ngOnInit() {
		this.setStaffType();
		this.getCurrentCompany();
		this.getCurrentStaffType();
		this.getPatientListFilters();
		this.subscribeToPatientListResponse();

		this.sharedPatientResponseService.queueInfoCounts$.subscribe(queueInfoCounts => {
			if (queueInfoCounts) {
				this.queueInfoCounts = queueInfoCounts;
			} else {
				this.queueInfoCounts = [
					{ label: QueueStatusEnum.WAIT_FOR_NURSE, count: 0 },
					{ label: QueueLabelEnum.WAIT_FOR_DOCTOR, count: 0 },
					{ label: QueueLabelEnum.MISSED, count: 0 },
					{ label: QueueLabelEnum.NOT_YET_CHECKED_IN, count: 0 }
				];
			}
			this.isQCountLoading = false;
			this.cdf.markForCheck();
		});
	}

	handleRouteData() {
		this.activatedRoute.parent?.data.pipe(this.pickFirstOrUntil()).subscribe({
			next: (data: Data) => {
				this.currentOpdStaffType = data["tabName"];
				this.setTabs(data["tabName"]);
				this.OPDRequestStateService.setCurrentOpdStaffType(data["tabName"]);
			}
		});
	}

	setTabs(tabName: string) {
		if (tabName == OpdStaffType.NURSE) {
			this.defaultListingTabs.splice(1, 0, {
				tabName: OpdListTypeEnum.PENDING,
				count: 0,
				icon: "patient-verify",
				path: "./pending"
			} as ITabConfig<OpdListTypeEnum>);
		} else if (tabName === OpdStaffType.DOCTOR) {
			this.defaultListingTabs.splice(1, 0, {
				tabName: OpdListTypeEnum.CHECK_IN,
				count: 0,
				icon: "patient-verify",
				path: "./check-in"
			} as ITabConfig<OpdListTypeEnum>);
		}
		this.listingTabs = [...this.defaultListingTabs];
	}

	private setStaffType() {
		this.authenticationService.currentUser$.pipe(this.pickFirstOrUntil()).subscribe({
			next: response => {
				this.currentUserIdUlid = response?.isSuperAdmin ? response?.idUlid : response?.staffIdUlid;
				this.currentStaffId = response.staffIdUlid;
				this.isSuperAdmin = response?.isSuperAdmin;
			}
		});
	}

	getCurrentStaffType() {
		this.currentStaffType = this.OPDRequestStateService.getCurrentOpdStaffType();
	}

	getAllPatientListCount(staffRole: string) {
		let currentUserId =
			this.currentStaffType === OpdStaffType.NURSE
				? { nsIdUlid: !this.isSuperAdmin ? getCurrentNursingStation() : null }
				: { primaryDoctorIdUlid: !this.isSuperAdmin ? this.currentUserIdUlid : null };
		this.filterConfig = {
			...this.filterConfig,
			q: { ...this.filterConfig.q, filters: { ...this.filterConfig.q.filters, ...currentUserId } }
		};
		if (this.filterConfig.q.filters) {
			this.filterConfig.q.filters.loggedInStaffId = this.currentStaffId;
		}
		this.opdWrapperService
			.getCardCount(staffRole, this.organizationId, this.filterConfig)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (!response) return;
					this.setCounts(response);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	setCounts(data: IOpdPatientCounts) {
		const countMap = {
			[OpdListTypeEnum.ALL_PATIENTS]: "todayAllVisitsCount",
			[OpdListTypeEnum.CHECK_IN]: "checkedInVisitsCount",
			[OpdListTypeEnum.PENDING]: "pendingVisitsCount",
			[OpdListTypeEnum.IN_PROGRESS]: "inProgressVisitsCount",
			[OpdListTypeEnum.COMPLETED]: "completedVisitsCount",
			[OpdListTypeEnum.WAITING_COMPLETE]: "waitingCompleteVisitsCount"
		};
		this.listingTabs.forEach(item => {
			const countKey = countMap[item.tabName];
			item.count = data[countKey] || 0;
		});
	}

	private getCurrentCompany() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickUntil())
			.subscribe({
				next: data => {
					if (!data.idUlid) return;
					this.organizationId = data?.idUlid;
					this.getAllPatientListCount(this.currentOpdStaffType);
				}
			});
	}

	openMedicalRecordRequestDialog() {
		this.matDialog.open(RequestPatientDocDialogComponent, {
			autoFocus: false,
			width: DIALOG_WIDTH_LG
		});
	}

	getPatientListFilters() {
		this.OPDRequestStateService._patientListFilter.pipe(this.pickUntil(), skip(1)).subscribe({
			next: data => {
				this.filterConfig = {
					...this.filterConfig,
					q: {
						...this.filterConfig.q,
						filters: {
							...this.filterConfig.q.filters,
							fromVisitDatetime: data?.q.filters?.fromVisitDatetime,
							toVisitDatetime: data?.q.filters?.toVisitDatetime
						}
					}
				};
				this.getAllPatientListCount(this.currentOpdStaffType);
			}
		});
	}

	subscribeToPatientListResponse() {
		this.sharedPatientResponseService.patientListResponse$.pipe(takeUntil(this.unsubscribe$)).subscribe(response => {
			this.patientListResponse = response;
		});
	}
}
